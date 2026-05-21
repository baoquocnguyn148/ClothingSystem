/* eslint-disable @typescript-eslint/no-explicit-any */
import { del, put } from "@vercel/blob";
import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import {
  findUserWithRoles,
  hashPassword,
  hashToken,
  issueTokenPair,
  requireRole,
  requireUser,
  verifyPassword,
  type SessionUser,
} from "@/lib/server/auth";
import { fail, ok, toNumber } from "@/lib/server/responses";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ path?: string[] }> };
type Handler = (request: NextRequest, path: string[]) => Promise<Response>;

const adminRoles = ["SuperAdmin", "Staff"];
const superAdminRoles = ["SuperAdmin"];
const insightRoles = ["SuperAdmin", "Staff", "Executive", "CEO", "CFO", "CMO", "COO", "BoardMember"];
const orderIncludes = {
  items: { include: { product: true, productSku: { include: { product: true } } } },
} as const;

function serialize<T>(data: T): T {
  return JSON.parse(
    JSON.stringify(data, (_key, value) => {
      if (typeof value === "bigint") return Number(value);
      if (value && typeof value === "object" && typeof value.toNumber === "function") return value.toNumber();
      return value;
    })
  ) as T;
}

function getQuery(request: NextRequest, key: string) {
  return request.nextUrl.searchParams.get(key) ?? undefined;
}

function parseIntId(value: string | undefined) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new Response("Invalid id", { status: 400 });
  return id;
}

async function json<T>(request: NextRequest): Promise<T> {
  return (await request.json()) as T;
}

function orderDto(order: any) {
  return {
    id: order.id,
    orderCode: order.orderCode,
    customerName: order.customerName,
    phone: order.phone,
    address: order.address,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    subTotal: Number(order.subTotal ?? 0),
    discountAmount: Number(order.discountAmount ?? 0),
    totalAmount: Number(order.totalAmount ?? 0),
    pointsEarned: order.pointsEarned,
    note: order.note,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: (order.items ?? []).map((item: any) => ({
      id: item.id,
      productId: item.productId,
      productSkuId: item.productSkuId,
      productName: item.product?.name ?? item.productSku?.product?.name,
      productImage: item.product?.imageUrl ?? item.productSku?.product?.imageUrl,
      skuCode: item.productSku?.skuCode ?? item.productSku?.sku,
      size: item.productSku?.size,
      color: item.productSku?.color,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice ?? 0),
      subtotal: Number(item.subtotal ?? 0),
      discountPercent: Number(item.discountPercent ?? 0),
    })),
  };
}

function productDto(product: any) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    imageUrl: product.imageUrl,
    price: Number(product.price ?? 0),
    stock: product.stock,
    isActive: product.isActive,
    categoryId: product.categoryId,
    category: product.category ? { id: product.category.id, name: product.category.name, slug: product.category.slug } : null,
    supplierId: product.supplierId,
    images: (product.images ?? []).map((image: any) => ({
      id: image.id,
      imageUrl: image.imageUrl,
      displayOrder: image.displayOrder,
    })),
    skus: (product.skus ?? []).map((sku: any) => ({
      id: sku.id,
      sku: sku.sku,
      SKU: sku.sku,
      skuCode: sku.skuCode,
      size: sku.size,
      color: sku.color,
      costPrice: sku.costPrice == null ? null : Number(sku.costPrice),
      sellingPrice: Number(sku.sellingPrice ?? 0),
      priceOverride: sku.priceOverride == null ? null : Number(sku.priceOverride),
      stock: sku.stock,
      isActive: sku.isActive,
      productId: sku.productId,
    })),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

async function logAudit(user: SessionUser | null, action: string, entityName: string, entityId?: string | number, details?: unknown) {
  await prisma.auditLog.create({
    data: {
      userId: user?.id,
      action,
      entityName,
      entityId: entityId == null ? undefined : String(entityId),
      details: details == null ? undefined : (details as any),
    },
  });
}

async function handleAuth(request: NextRequest, path: string[]) {
  const action = path[1];
  if (request.method === "POST" && action === "login") {
    const body = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(await json(request));
    const found = await findUserWithRoles(body.email.toLowerCase());
    if (!found || !(await verifyPassword(body.password, found.user.passwordHash))) {
      return fail("Email hoặc mật khẩu không đúng.", 401);
    }
    const session = { id: found.user.id, email: found.user.email, fullName: found.user.fullName, roles: found.roles };
    return ok(await issueTokenPair(session));
  }

  if (request.method === "POST" && action === "register") {
    const body = z
      .object({
        email: z.string().email(),
        password: z.string().min(8),
        fullName: z.string().min(2),
        phoneNumber: z.string().optional(),
      })
      .parse(await json(request));

    const email = body.email.toLowerCase();
    if (await prisma.user.findUnique({ where: { email } })) return fail("Email đã tồn tại.", 409);
    const userRole = await prisma.role.upsert({ where: { name: "User" }, update: {}, create: { name: "User" } });
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: await hashPassword(body.password),
        fullName: body.fullName,
        phoneNumber: body.phoneNumber,
        roles: { create: { roleId: userRole.id } },
      },
    });
    return ok(await issueTokenPair({ id: user.id, email: user.email, fullName: user.fullName, roles: ["User"] }));
  }

  if (request.method === "POST" && action === "refresh") {
    const body = z.object({ refreshToken: z.string().min(1) }).parse(await json(request));
    const tokenHash = await hashToken(body.refreshToken);
    const row = await prisma.refreshToken.findUnique({ where: { tokenHash }, include: { user: true } });
    if (!row || row.revokedAt || row.expiresAt <= new Date()) return fail("Refresh token không hợp lệ.", 401);
    await prisma.refreshToken.update({ where: { id: row.id }, data: { revokedAt: new Date() } });
    const roles = (await prisma.userRole.findMany({ where: { userId: row.userId }, include: { role: true } })).map((x) => x.role.name);
    return ok(await issueTokenPair({ id: row.user.id, email: row.user.email, fullName: row.user.fullName, roles }));
  }

  if (request.method === "POST" && action === "revoke") {
    await requireUser(request);
    const body = z.object({ refreshToken: z.string().min(1) }).parse(await json(request));
    await prisma.refreshToken.updateMany({ where: { tokenHash: await hashToken(body.refreshToken) }, data: { revokedAt: new Date() } });
    return ok("revoked");
  }

  if (request.method === "POST" && action === "change-password") {
    const user = await requireUser(request);
    const body = z.object({ currentPassword: z.string(), newPassword: z.string().min(8) }).parse(await json(request));
    const dbUser = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    if (!(await verifyPassword(body.currentPassword, dbUser.passwordHash))) return fail("Mật khẩu hiện tại không đúng.", 400);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(body.newPassword) } });
    return ok("updated");
  }

  if (request.method === "GET" && action === "me") {
    const user = await requireUser(request);
    return ok({ id: user.id, email: user.email, fullName: user.fullName, roles: user.roles, Roles: user.roles });
  }

  return fail("Auth endpoint not found", 404);
}

async function handleCatalog(request: NextRequest, path: string[]) {
  const action = path[1];
  if (request.method === "GET" && action === "products" && path[2]) {
    const lookup = path[2];
    const product = await prisma.product.findFirst({
      where: /^\d+$/.test(lookup) ? { id: Number(lookup) } : { slug: lookup },
      include: { category: true, images: { orderBy: { displayOrder: "asc" } }, skus: true },
    });
    return product ? ok(productDto(product)) : fail("not found", 404);
  }

  if (request.method === "GET" && action === "products") {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: { category: true, images: { orderBy: { displayOrder: "asc" } }, skus: true },
      orderBy: { createdAt: "desc" },
    });
    return ok(products.map(productDto));
  }

  if (request.method === "POST" && action === "products") {
    const user = await requireRole(request, adminRoles);
    const body = await json<any>(request);
    const product = await prisma.product.create({
      data: {
        name: String(body.name),
        slug: String(body.slug ?? String(body.name).toLowerCase().replace(/\s+/g, "-")),
        description: body.description,
        imageUrl: body.imageUrl,
        price: toNumber(body.price),
        stock: toNumber(body.stock),
        categoryId: body.categoryId ? Number(body.categoryId) : undefined,
        supplierId: body.supplierId ? Number(body.supplierId) : undefined,
        isActive: body.isActive ?? true,
      },
    });
    await logAudit(user, "CreateProduct", "Product", product.id, body);
    return ok(product, "created");
  }

  if (request.method === "PUT" && action === "products" && path[2]) {
    const user = await requireRole(request, adminRoles);
    const id = parseIntId(path[2]);
    const body = await json<any>(request);
    const product = await prisma.product.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        imageUrl: body.imageUrl,
        price: body.price == null ? undefined : toNumber(body.price),
        stock: body.stock == null ? undefined : toNumber(body.stock),
        categoryId: body.categoryId ? Number(body.categoryId) : undefined,
        supplierId: body.supplierId ? Number(body.supplierId) : undefined,
        isActive: body.isActive,
      },
    });
    await logAudit(user, "UpdateProduct", "Product", id, body);
    return ok(product, "updated");
  }

  if (request.method === "DELETE" && action === "products" && path[2]) {
    const user = await requireRole(request, superAdminRoles);
    const id = parseIntId(path[2]);
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    await logAudit(user, "DeleteProduct", "Product", id);
    return ok("deleted");
  }

  if (request.method === "GET" && action === "categories") {
    return ok(await prisma.category.findMany({ where: { isActive: true }, orderBy: [{ displayOrder: "asc" }, { name: "asc" }] }));
  }

  if (request.method === "GET" && action === "banners") {
    return ok(await prisma.banner.findMany({ where: { isActive: true }, orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] }));
  }

  if (request.method === "GET" && action === "reviews") {
    const reviews = await prisma.productReview.findMany({ include: { product: true }, orderBy: { createdAt: "desc" } });
    return ok(reviews.map((review) => ({ ...serialize(review), product: review.product ? productDto({ ...review.product, images: [], skus: [] }) : null })));
  }

  return fail("Catalog endpoint not found", 404);
}

async function ensureDefaultStore() {
  return prisma.store.upsert({
    where: { id: 1 },
    update: {},
    create: { name: "BN Store Online", address: "Ho Chi Minh City", phone: "0900000000" },
  });
}

async function deductStock(orderId: number) {
  const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
  if (order.note?.includes("[STOCK_DEDUCTED]")) return;

  for (const item of order.items) {
    if (item.productSkuId) {
      const sku = await prisma.productSku.update({
        where: { id: item.productSkuId },
        data: { stock: { decrement: item.quantity } },
      });
      await prisma.product.update({ where: { id: sku.productId }, data: { stock: { decrement: item.quantity } } });
    } else if (item.productId) {
      await prisma.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
    }
  }

  await prisma.order.update({ where: { id: order.id }, data: { note: `${order.note ?? ""} [STOCK_DEDUCTED]`.trim() } });
}

async function restoreStock(order: any) {
  if (order.note?.includes("[STOCK_RESTORED]")) return;
  for (const item of order.items ?? []) {
    if (item.productSkuId) {
      const sku = await prisma.productSku.update({ where: { id: item.productSkuId }, data: { stock: { increment: item.quantity } } });
      await prisma.product.update({ where: { id: sku.productId }, data: { stock: { increment: item.quantity } } });
    } else if (item.productId) {
      await prisma.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
    }
  }
  await prisma.order.update({ where: { id: order.id }, data: { note: `${order.note ?? ""} [STOCK_RESTORED]`.trim() } });
}

async function handleCommerce(request: NextRequest, path: string[]) {
  const action = path[1];
  if (request.method === "GET" && action === "vouchers") {
    return ok(await prisma.voucher.findMany({ where: { isActive: true, expiryDate: { gte: new Date() } }, orderBy: { createdAt: "desc" } }));
  }

  if (request.method === "GET" && action === "payments" && path[2] === "vnpay" && path[3] === "callback") {
    const transactionId = getQuery(request, "vnp_TransactionNo") ?? getQuery(request, "vnp_TxnRef") ?? `vnpay-${Date.now()}`;
    const orderCode = getQuery(request, "vnp_TxnRef")?.split("_")[0];
    const isSuccessful = getQuery(request, "vnp_ResponseCode") === "00";
    await prisma.paymentEvent.upsert({
      where: { provider_transactionId: { provider: "VNPAY", transactionId } },
      update: { isSuccessful, processedAt: new Date(), orderCode },
      create: { provider: "VNPAY", transactionId, orderCode, isSuccessful, processedAt: new Date() },
    });
    return ok(null, isSuccessful ? "payment confirmed" : "payment failed");
  }

  const user = await requireUser(request);

  if (request.method === "GET" && action === "orders" && path[2]) {
    const id = parseIntId(path[2]);
    const order = await prisma.order.findFirst({ where: { id, userId: user.id }, include: orderIncludes });
    return order ? ok(orderDto(order)) : fail("not found", 404);
  }

  if (request.method === "GET" && action === "orders") {
    const orders = await prisma.order.findMany({ where: { userId: user.id }, include: orderIncludes, orderBy: { createdAt: "desc" } });
    return ok(orders.map(orderDto));
  }

  if (request.method === "GET" && action === "notifications") {
    return ok(await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }));
  }

  if (action === "addresses") {
    if (request.method === "GET") {
      return ok(await prisma.userAddress.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }));
    }
    if (request.method === "POST") {
      const body = await json<any>(request);
      const hasAddress = await prisma.userAddress.count({ where: { userId: user.id } });
      if (body.isDefault || !hasAddress) await prisma.userAddress.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
      return ok(
        await prisma.userAddress.create({
          data: {
            userId: user.id,
            fullName: String(body.fullName).trim(),
            phoneNumber: String(body.phoneNumber).trim(),
            addressLine: String(body.addressLine).trim(),
            isDefault: Boolean(body.isDefault || !hasAddress),
          },
        }),
        "created"
      );
    }
    if (request.method === "PUT" && path[2]) {
      const id = parseIntId(path[2]);
      const body = await json<any>(request);
      if (body.isDefault) await prisma.userAddress.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
      const updated = await prisma.userAddress.updateMany({
        where: { id, userId: user.id },
        data: {
          fullName: body.fullName,
          phoneNumber: body.phoneNumber,
          addressLine: body.addressLine,
          isDefault: body.isDefault,
        },
      });
      if (!updated.count) return fail("address not found", 404);
      return ok(await prisma.userAddress.findUnique({ where: { id } }), "updated");
    }
    if (request.method === "DELETE" && path[2]) {
      const deleted = await prisma.userAddress.deleteMany({ where: { id: parseIntId(path[2]), userId: user.id } });
      if (!deleted.count) return fail("address not found", 404);
      return ok("deleted");
    }
    if (request.method === "PATCH" && path[2] && path[3] === "default") {
      const id = parseIntId(path[2]);
      await prisma.userAddress.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
      const updated = await prisma.userAddress.updateMany({ where: { id, userId: user.id }, data: { isDefault: true } });
      if (!updated.count) return fail("address not found", 404);
      return ok(await prisma.userAddress.findUnique({ where: { id } }), "updated");
    }
  }

  if (action === "wishlist") {
    if (request.method === "GET") {
      return ok(await prisma.wishlistItem.findMany({ where: { userId: user.id }, include: { product: true }, orderBy: { createdAt: "desc" } }));
    }
    if (request.method === "POST" && path[2]) {
      const productId = parseIntId(path[2]);
      await prisma.wishlistItem.upsert({ where: { userId_productId: { userId: user.id, productId } }, update: {}, create: { userId: user.id, productId } });
      return ok("ok");
    }
    if (request.method === "DELETE" && path[2]) {
      const productId = parseIntId(path[2]);
      await prisma.wishlistItem.deleteMany({ where: { userId: user.id, productId } });
      return ok("ok");
    }
  }

  if (request.method === "POST" && action === "checkout") {
    const body = await json<any>(request);
    const items = Array.isArray(body.items) ? body.items : [];
    if (!items.length) return fail("Giỏ hàng trống.", 400);
    const store = await ensureDefaultStore();

    const order = await prisma.$transaction(async (tx) => {
      let subTotal = 0;
      const detailInputs = [];
      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: Number(item.productId) }, include: { skus: true } });
        if (!product || !product.isActive) throw new Error(`Sản phẩm #${item.productId} không khả dụng.`);
        const qty = Math.max(1, Number(item.quantity ?? 1));
        let unitPrice = Number(product.price);
        if (item.productSkuId) {
          const sku = await tx.productSku.findUnique({ where: { id: Number(item.productSkuId) } });
          if (!sku || sku.productId !== product.id) throw new Error(`SKU #${item.productSkuId} không hợp lệ.`);
          if (sku.stock < qty) throw new Error(`SKU #${sku.id} không đủ tồn.`);
          unitPrice = Number(sku.priceOverride ?? sku.sellingPrice);
        } else if (product.stock < qty) {
          throw new Error(`Sản phẩm #${product.id} không đủ tồn.`);
        }
        subTotal += unitPrice * qty;
        detailInputs.push({ productId: product.id, productSkuId: item.productSkuId ? Number(item.productSkuId) : undefined, quantity: qty, unitPrice, subtotal: unitPrice * qty });
      }

      let discount = 0;
      let voucherId: number | undefined;
      if (body.voucherCode) {
        const voucher = await tx.voucher.findUnique({ where: { code: String(body.voucherCode) } });
        if (voucher && voucher.isActive && voucher.expiryDate >= new Date() && voucher.usedCount < voucher.maxUsageCount && subTotal >= Number(voucher.minOrderAmount)) {
          discount = Number(voucher.discountAmount);
          voucherId = voucher.id;
          await tx.voucher.update({ where: { id: voucher.id }, data: { usedCount: { increment: 1 } } });
        }
      }

      return tx.order.create({
        data: {
          orderCode: `BN${Date.now()}`,
          customerName: body.customerName,
          phone: body.phone,
          address: body.address,
          note: body.note,
          paymentMethod: body.paymentMethod === "VNPAY" ? "EWallet" : "Cash",
          paymentStatus: "Unpaid",
          status: "Pending",
          storeId: store.id,
          userId: user.id,
          voucherId,
          subTotal,
          discountAmount: discount,
          totalAmount: Math.max(0, subTotal - discount),
          pointsEarned: Math.floor(Math.max(0, subTotal - discount) / 100000),
          items: { create: detailInputs },
        },
        include: orderIncludes,
      });
    });

    if (order.paymentMethod === "Cash") await deductStock(order.id);
    const full = await prisma.order.findUniqueOrThrow({ where: { id: order.id }, include: orderIncludes });
    return ok(orderDto(full), "created");
  }

  return fail("Commerce endpoint not found", 404);
}

function canMoveOrder(current: string, next: string) {
  if (current === next) return true;
  if (["Cancelled", "Returned"].includes(current)) return false;
  if (current === "Completed") return next === "Returned";
  const allowed: Record<string, string[]> = {
    Pending: ["Confirmed", "Processing", "Cancelled"],
    Confirmed: ["Processing", "Cancelled"],
    Processing: ["Shipped", "Cancelled"],
    Shipped: ["Completed", "Returned"],
  };
  return allowed[current]?.includes(next) ?? false;
}

function canMovePurchase(current: string, next: string) {
  if (current === next) return true;
  if (["Received", "Cancelled"].includes(current)) return false;
  const allowed: Record<string, string[]> = { Draft: ["Sent", "Cancelled"], Sent: ["Confirmed", "Cancelled"], Confirmed: ["Received", "Cancelled"] };
  return allowed[current]?.includes(next) ?? false;
}

function canMoveReturn(current: string, next: string) {
  if (current === next) return true;
  if (["Rejected", "Completed"].includes(current)) return false;
  const allowed: Record<string, string[]> = { Pending: ["Approved", "Rejected"], Approved: ["Completed"] };
  return allowed[current]?.includes(next) ?? false;
}

async function handleAdmin(request: NextRequest, path: string[]) {
  const user = await requireRole(request, path[1] === "audit-logs" ? superAdminRoles : adminRoles);
  const action = path[1];

  if (request.method === "GET" && action === "dashboard") {
    const [totalProducts, totalOrders, pendingOrders, totalCustomers, revenue] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.count({ where: { status: "Pending" } }),
      prisma.customer.count(),
      prisma.order.aggregate({ where: { status: "Completed" }, _sum: { totalAmount: true } }),
    ]);
    return ok({ totalProducts, totalOrders, pendingOrders, totalCustomers, revenue: Number(revenue._sum.totalAmount ?? 0), totalRevenue: Number(revenue._sum.totalAmount ?? 0) });
  }

  if (request.method === "GET" && action === "dashboard" && path[2] === "stats") {
    return ok(await buildDashboardStats());
  }

  if (request.method === "GET" && action === "orders" && path[2]) {
    const order = await prisma.order.findUnique({ where: { id: parseIntId(path[2]) }, include: orderIncludes });
    return order ? ok(orderDto(order)) : fail("not found", 404);
  }

  if (request.method === "GET" && action === "orders") {
    const orders = await prisma.order.findMany({ include: orderIncludes, orderBy: { createdAt: "desc" } });
    return ok(orders.map(orderDto));
  }

  if (request.method === "PATCH" && action === "orders" && path[2] && path[3] === "status") {
    const id = parseIntId(path[2]);
    const status = getQuery(request, "status");
    const order = await prisma.order.findUniqueOrThrow({ where: { id }, include: orderIncludes });
    if (!status || !canMoveOrder(order.status, status)) return fail(`invalid order status transition: ${order.status} -> ${status}`, 400);
    if (status === "Cancelled" && order.note?.includes("[STOCK_DEDUCTED]")) await restoreStock(order);
    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: status as any,
        paymentStatus: status === "Completed" && order.paymentMethod === "Cash" ? "Paid" : undefined,
      },
      include: orderIncludes,
    });
    if (order.userId) {
      await prisma.notification.create({
        data: {
          userId: order.userId,
          title: "Cập nhật đơn hàng",
          message: `Đơn hàng ${order.orderCode} đã chuyển sang trạng thái ${status}.`,
          actionUrl: `/account/orders/${order.id}`,
        },
      });
    }
    await logAudit(user, "UpdateOrderStatus", "Order", id, { status });
    return ok(orderDto(updated), "updated");
  }

  if (request.method === "POST" && action === "products" && path[2] && path[3] === "image") {
    const id = parseIntId(path[2]);
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return fail("image is required", 400);
    if (!process.env.BLOB_READ_WRITE_TOKEN) return fail("BLOB_READ_WRITE_TOKEN is required for Vercel Blob uploads.", 501);
    const blob = await put(`products/${Date.now()}-${file.name}`, file, { access: "public" });
    await prisma.product.update({ where: { id }, data: { imageUrl: blob.url, images: { create: { imageUrl: blob.url, displayOrder: 0 } } } });
    await logAudit(user, "UploadProductImage", "Product", id, { imageUrl: blob.url });
    return ok({ imageUrl: blob.url }, "uploaded");
  }

  if (request.method === "DELETE" && action === "products" && path[2] && path[3] === "image") {
    const id = parseIntId(path[2]);
    const product = await prisma.product.findUnique({ where: { id }, include: { images: true } });
    if (!product) return fail("product not found", 404);
    if (product.imageUrl?.startsWith("http")) await del(product.imageUrl).catch(() => undefined);
    await prisma.product.update({ where: { id }, data: { imageUrl: null, images: { deleteMany: {} } } });
    await logAudit(user, "DeleteProductImage", "Product", id);
    return ok("deleted");
  }

  if (request.method === "GET" && action === "inventory") {
    return ok(await prisma.inventory.findMany({ include: { productSku: { include: { product: true } }, store: true }, orderBy: { lastUpdated: "desc" } }));
  }

  if (request.method === "GET" && action === "audit-logs") {
    const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
    return ok(logs.map((log) => ({ ...log, timestamp: log.createdAt })));
  }

  if (request.method === "GET" && action === "vouchers") return ok(await prisma.voucher.findMany({ orderBy: { createdAt: "desc" } }));

  if (request.method === "GET" && action === "customers") {
    const customers = await prisma.customer.findMany({ orderBy: { createdAt: "desc" } });
    const orders = await prisma.order.groupBy({ by: ["userId"], _count: true });
    const countByUser = new Map(orders.map((row) => [row.userId, row._count]));
    return ok(customers.map((customer) => ({ ...serialize(customer), orderCount: customer.userId ? countByUser.get(customer.userId) ?? 0 : 0 })));
  }

  if (request.method === "GET" && action === "suppliers") {
    const suppliers = await prisma.supplier.findMany({ include: { products: true, purchaseOrders: true }, orderBy: { name: "asc" } });
    return ok(suppliers.map((supplier) => ({ ...serialize(supplier), productCount: supplier.products.length, purchaseOrderCount: supplier.purchaseOrders.length })));
  }

  if (request.method === "GET" && action === "purchase-orders") {
    const purchaseOrders = await prisma.purchaseOrder.findMany({ include: { supplier: true, store: true, details: true }, orderBy: { createdAt: "desc" } });
    return ok(purchaseOrders.map((po) => ({ ...serialize(po), itemCount: po.details.reduce((sum, item) => sum + item.quantityOrdered, 0), receivedItemCount: po.details.reduce((sum, item) => sum + item.quantityReceived, 0), lineCount: po.details.length })));
  }

  if (request.method === "PATCH" && action === "purchase-orders" && path[2] && path[3] === "status") {
    const id = parseIntId(path[2]);
    const status = getQuery(request, "status");
    const po = await prisma.purchaseOrder.findUniqueOrThrow({ where: { id }, include: { details: { include: { productSku: true } }, supplier: true, store: true } });
    if (!status || !canMovePurchase(po.status, status)) return fail(`invalid purchase order status transition: ${po.status} -> ${status}`, 400);
    await prisma.$transaction(async (tx) => {
      if (status === "Received" && !po.receivedDate) {
        for (const detail of po.details) {
          const qty = detail.quantityOrdered - detail.quantityReceived;
          if (qty <= 0) continue;
          const inv = await tx.inventory.upsert({
            where: { storeId_productSkuId: { storeId: po.storeId, productSkuId: detail.productSkuId } },
            update: { quantityOnHand: { increment: qty }, lastUpdated: new Date() },
            create: { storeId: po.storeId, productSkuId: detail.productSkuId, quantityOnHand: qty },
          });
          await tx.stockAdjustment.create({ data: { inventoryId: inv.id, quantityBefore: inv.quantityOnHand - qty, quantityChange: qty, quantityAfter: inv.quantityOnHand, reason: "PurchaseOrder", note: `Received ${po.poCode}` } });
          await tx.productSku.update({ where: { id: detail.productSkuId }, data: { stock: { increment: qty } } });
          await tx.product.update({ where: { id: detail.productSku.productId }, data: { stock: { increment: qty } } });
          await tx.purchaseOrderDetail.update({ where: { id: detail.id }, data: { quantityReceived: { increment: qty } } });
        }
      }
      await tx.purchaseOrder.update({ where: { id }, data: { status: status as any, receivedDate: status === "Received" ? new Date() : undefined } });
    });
    await logAudit(user, "UpdatePurchaseOrderStatus", "PurchaseOrder", id, { status });
    return ok(await prisma.purchaseOrder.findUnique({ where: { id }, include: { supplier: true, store: true, details: true } }), "updated");
  }

  if (request.method === "GET" && action === "returns") {
    const returns = await prisma.returnRequest.findMany({ include: { order: true }, orderBy: { createdAt: "desc" } });
    return ok(returns.map((item) => ({ ...serialize(item), orderCode: item.order.orderCode, customerName: item.order.customerName })));
  }

  if (request.method === "PATCH" && action === "returns" && path[2] && path[3] === "status") {
    const id = parseIntId(path[2]);
    const status = getQuery(request, "status");
    const body = await json<any>(request).catch(() => ({}));
    const ret = await prisma.returnRequest.findUniqueOrThrow({ where: { id }, include: { order: { include: orderIncludes } } });
    if (!status || !canMoveReturn(ret.status, status)) return fail(`invalid return status transition: ${ret.status} -> ${status}`, 400);
    if (status === "Completed") await restoreStock(ret.order);
    const updated = await prisma.returnRequest.update({ where: { id }, data: { status: status as any, adminNote: body.adminNote, processedAt: new Date(), order: { update: { status: status === "Completed" ? "Returned" : undefined, paymentStatus: status === "Completed" && Number(ret.refundAmount) > 0 ? "Refunded" : undefined } } }, include: { order: true } });
    await logAudit(user, "UpdateReturnStatus", "ReturnRequest", id, { status });
    return ok({ ...serialize(updated), orderCode: updated.order.orderCode, customerName: updated.order.customerName }, "updated");
  }

  if (request.method === "GET" && action === "campaigns") {
    return ok(await prisma.campaign.findMany({ include: { voucher: true }, orderBy: { createdAt: "desc" } }));
  }

  if (request.method === "GET" && action === "payment-events") {
    return ok(await prisma.paymentEvent.findMany({ orderBy: { createdAt: "desc" }, take: 500 }));
  }

  if (action === "banners") {
    if (request.method === "GET") return ok(await prisma.banner.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] }));
    if (request.method === "POST") {
      const body = await json<any>(request);
      const banner = await prisma.banner.create({ data: { title: body.title, subTitle: body.subTitle, imageUrl: body.imageUrl, linkUrl: body.linkUrl, position: body.position ?? "Hero", isActive: body.isActive ?? true, displayOrder: Number(body.displayOrder ?? 0) } });
      await logAudit(user, "CreateBanner", "Banner", banner.id, body);
      return ok(banner, "created");
    }
    if (request.method === "PUT" && path[2]) {
      const id = parseIntId(path[2]);
      const body = await json<any>(request);
      const banner = await prisma.banner.update({ where: { id }, data: { title: body.title, subTitle: body.subTitle, imageUrl: body.imageUrl, linkUrl: body.linkUrl, position: body.position, isActive: body.isActive, displayOrder: Number(body.displayOrder ?? 0) } });
      await logAudit(user, "UpdateBanner", "Banner", id, body);
      return ok(banner, "updated");
    }
    if (request.method === "DELETE" && path[2]) {
      const id = parseIntId(path[2]);
      await prisma.banner.delete({ where: { id } });
      await logAudit(user, "DeleteBanner", "Banner", id);
      return ok("deleted");
    }
  }

  return fail("Admin endpoint not found", 404);
}

async function buildDashboardStats() {
  const from = new Date();
  from.setDate(from.getDate() - 6);
  from.setHours(0, 0, 0, 0);
  const orders = await prisma.order.findMany({ where: { createdAt: { gte: from } }, include: { items: { include: { product: { include: { category: true } } } } } });
  const weeklyRevenue = Array.from({ length: 7 }, (_v, index) => {
    const day = new Date(from);
    day.setDate(day.getDate() + index);
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const dayOrders = orders.filter((order) => order.createdAt >= day && order.createdAt < next);
    return {
      date: day.toISOString().slice(0, 10),
      label: day.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }),
      revenue: dayOrders.filter((order) => !["Cancelled", "Returned"].includes(order.status)).reduce((sum, order) => sum + Number(order.totalAmount), 0),
      orders: dayOrders.length,
    };
  });

  const categoryMap = new Map<string, { category: string; quantity: number; revenue: number }>();
  for (const order of orders.filter((item) => !["Cancelled", "Returned"].includes(item.status))) {
    for (const item of order.items) {
      const category = item.product?.category?.name ?? "Uncategorized";
      const current = categoryMap.get(category) ?? { category, quantity: 0, revenue: 0 };
      current.quantity += item.quantity;
      current.revenue += Number(item.subtotal);
      categoryMap.set(category, current);
    }
  }

  const recentOrders = await prisma.order.findMany({ include: orderIncludes, orderBy: { createdAt: "desc" }, take: 8 });
  return {
    weeklyRevenue,
    categoryShare: Array.from(categoryMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
    recentOrders: recentOrders.map(orderDto),
  };
}

async function handleHrm(request: NextRequest, path: string[]) {
  await requireRole(request, adminRoles);
  const action = path[1];
  if (request.method !== "GET") return fail("HRM write endpoints are not implemented yet", 405);

  if (action === "employees") return ok(await prisma.employee.findMany({ include: { department: true, store: true }, orderBy: { createdAt: "desc" } }));
  if (action === "departments") return ok(await prisma.department.findMany({ orderBy: { name: "asc" } }));
  if (action === "attendances") return ok(await prisma.attendance.findMany({ include: { employee: true }, orderBy: { date: "desc" } }));
  if (action === "payrolls") return ok(await prisma.payroll.findMany({ include: { employee: true }, orderBy: [{ year: "desc" }, { month: "desc" }] }));
  if (action === "kpi-reviews") return ok(await prisma.kpiReview.findMany({ include: { employee: true }, orderBy: [{ year: "desc" }, { month: "desc" }] }));
  if (action === "schedules") return ok(await prisma.schedule.findMany({ include: { employee: true, shift: true }, orderBy: { date: "desc" } }));
  if (action === "leave-requests") return ok(await prisma.leaveRequest.findMany({ include: { employee: true }, orderBy: { createdAt: "desc" } }));
  return fail("HRM endpoint not found", 404);
}

async function handleInsights(request: NextRequest, path: string[]) {
  await requireRole(request, insightRoles);
  const action = path.slice(1).join("/");
  if (request.method !== "GET") return fail("Insights are read-only", 405);

  if (action === "analytics-summary") {
    const [totalSalesRows, totalRevenue, totalCustomers, totalProducts] = await Promise.all([
      prisma.orderDetail.count(),
      prisma.order.aggregate({ where: { status: "Completed" }, _sum: { totalAmount: true } }),
      prisma.customer.count(),
      prisma.product.count(),
    ]);
    return ok({ totalSalesRows, totalRevenue: Number(totalRevenue._sum.totalAmount ?? 0), totalCustomers, totalProducts });
  }

  if (action === "crm/rfm-segments") {
    const orders = await prisma.order.findMany({ where: { userId: { not: null }, status: "Completed" } });
    return ok({
      champions: orders.filter((order) => Number(order.totalAmount) >= 1000000).length,
      loyal: new Set(orders.map((order) => order.userId)).size,
      atRisk: await prisma.user.count({ where: { orders: { none: { createdAt: { gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) } } } } }),
    });
  }

  if (action === "inventory/intelligence") {
    const threshold = Number(getQuery(request, "lowStockThreshold") ?? 10);
    const lowStock = await prisma.productSku.findMany({ where: { stock: { lte: threshold } }, include: { product: true } });
    return ok({ lowStockCount: lowStock.length, lowStock });
  }

  if (action === "customers") return ok(await prisma.customer.findMany({ orderBy: { createdAt: "desc" } }));
  if (action === "campaigns") return ok(await prisma.campaign.findMany({ include: { voucher: true }, orderBy: { createdAt: "desc" } }));
  if (action === "executive/financial-kpis") return ok({ revenue: 0, grossMargin: 0, averageOrderValue: 0 });
  if (action === "executive/operational-metrics") return ok({ fulfillmentRate: 0, stockTurnover: 0, returnRate: 0 });
  return fail("Insights endpoint not found", 404);
}

const routers: Record<string, Handler> = {
  auth: handleAuth,
  catalog: handleCatalog,
  commerce: handleCommerce,
  admin: handleAdmin,
  hrm: handleHrm,
  insights: handleInsights,
};

async function dispatch(request: NextRequest, context: Params) {
  const { path = [] } = await context.params;
  const root = path[0];
  const router = root ? routers[root] : null;
  if (!router) return fail("API endpoint not found", 404);

  try {
    return await router(request, path);
  } catch (error) {
    if (error instanceof Response) return error;
    if (error instanceof z.ZodError) return fail("invalid data", 400, error.flatten());
    const message = error instanceof Error ? error.message : "Internal server error";
    const status = message.includes("not found") ? 404 : 500;
    return fail(message, status);
  }
}

export const GET = dispatch;
export const POST = dispatch;
export const PUT = dispatch;
export const PATCH = dispatch;
export const DELETE = dispatch;
