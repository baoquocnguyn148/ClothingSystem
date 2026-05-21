import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function ensureRole(name: string) {
  return prisma.role.upsert({ where: { name }, update: {}, create: { name } });
}

async function ensureUser(email: string, password: string, fullName: string, roles: string[]) {
  const roleRows = await Promise.all(roles.map(ensureRole));
  const user = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash: await bcrypt.hash(password, 12),
      fullName,
      isActive: true,
    },
    create: {
      email,
      passwordHash: await bcrypt.hash(password, 12),
      fullName,
      isActive: true,
    },
  });

  for (const role of roleRows) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id },
    });
  }

  return user;
}

async function main() {
  await Promise.all(["SuperAdmin", "Staff", "User", "Customer"].map(ensureRole));
  const admin = await ensureUser("admin@bnstore.vn", "Admin@123", "BN Store Admin", ["SuperAdmin"]);
  await ensureUser("admin@gmail.com", "Admin@123", "System Admin", ["SuperAdmin"]);
  const customer = await ensureUser("customer@bnstore.vn", "Customer@123", "Demo Customer", ["User", "Customer"]);

  const store = await prisma.store.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, name: "BN Store Online", address: "Ho Chi Minh City", phone: "0900000000" },
  });

  const supplier = await prisma.supplier.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, name: "Main Supplier", phone: "0900000000", email: "supplier@bnstore.vn" },
  });

  const categories = [
    { name: "Tops", slug: "tops", displayOrder: 1 },
    { name: "Bottoms", slug: "bottoms", displayOrder: 2 },
    { name: "Outerwear", slug: "outerwear", displayOrder: 3 },
    { name: "Accessories", slug: "accessories", displayOrder: 4 },
  ];
  const categoryRows = new Map<string, { id: number }>();
  for (const category of categories) {
    const row = await prisma.category.upsert({ where: { slug: category.slug }, update: category, create: category });
    categoryRows.set(category.slug, row);
  }

  await prisma.banner.deleteMany();
  await prisma.banner.createMany({
    data: [
      { title: "NEW COLLECTION 2026", subTitle: "FOR DREAMERS ONLY", imageUrl: "/images/banners/hero-main.png", position: "Hero", linkUrl: "/products", displayOrder: 1 },
      { title: "PREMIUM TOPS", subTitle: "ESSENTIALS", imageUrl: "/images/banners/cat-tops.png", position: "Category1", linkUrl: "/products?cat=tops", displayOrder: 2 },
      { title: "BOTTOMS", subTitle: "ALL DAY COMFORT", imageUrl: "/images/banners/cat-bottoms.png", position: "Category2", linkUrl: "/products?cat=bottoms", displayOrder: 3 },
      { title: "ACCESSORIES", subTitle: "COMPLETE YOUR LOOK", imageUrl: "/images/banners/cat-acc.png", position: "Category3", linkUrl: "/products?cat=accessories", displayOrder: 4 },
    ],
  });

  const products = [
    { name: "HOTEL MAMA LONGSLEEVE - YELLOW", slug: "hotel-mama-longsleeve-yellow", category: "tops", price: 350000, imageUrl: "/uploads/products/htel-mama-longsleeve--yellow.jpeg" },
    { name: "SSMA MMF V2 JEANS - BLUE", slug: "ssma-mmf-v2-jeans-blue", category: "bottoms", price: 450000, imageUrl: "/uploads/products/ssma-mmf-v2-jeans--blue.jpg" },
    { name: "SSMA COACH TRACK JACKET - BLACK", slug: "ssma-coach-track-jacket-black", category: "outerwear", price: 650000, imageUrl: "/uploads/products/ssma-coach-track-jacket--black.jpg" },
    { name: "SSMA IGIFMS CAP - BLUE", slug: "ssma-igifms-cap-blue", category: "accessories", price: 450000, imageUrl: "/uploads/products/ssma-igifms-cap--blue.jpeg" },
  ];

  for (const product of products) {
    const created = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        price: product.price,
        stock: 40,
        imageUrl: product.imageUrl,
        categoryId: categoryRows.get(product.category)?.id,
      },
      create: {
        name: product.name,
        slug: product.slug,
        description: product.name,
        price: product.price,
        stock: 40,
        imageUrl: product.imageUrl,
        categoryId: categoryRows.get(product.category)?.id,
        supplierId: supplier.id,
        images: { create: { imageUrl: product.imageUrl, displayOrder: 0 } },
      },
    });

    for (const size of ["S", "M", "L", "XL"]) {
      const skuCode = `${product.slug.toUpperCase()}-${size}`;
      const sku = await prisma.productSku.upsert({
        where: { skuCode },
        update: {
          sellingPrice: product.price,
          stock: 10,
        },
        create: {
          productId: created.id,
          sku: skuCode,
          skuCode,
          size,
          color: "Default",
          sellingPrice: product.price,
          stock: 10,
        },
      });

      await prisma.inventory.upsert({
        where: { storeId_productSkuId: { storeId: store.id, productSkuId: sku.id } },
        update: { quantityOnHand: sku.stock },
        create: { storeId: store.id, productSkuId: sku.id, quantityOnHand: sku.stock },
      });
    }
  }

  await prisma.customer.upsert({
    where: { userId: customer.id },
    update: { fullName: "Demo Customer", phone: "0912345678", email: customer.email },
    create: { userId: customer.id, fullName: "Demo Customer", phone: "0912345678", email: customer.email },
  });

  await prisma.voucher.upsert({
    where: { code: "BNWELCOME" },
    update: {},
    create: { code: "BNWELCOME", discountAmount: 50000, minOrderAmount: 300000, expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), maxUsageCount: 100 },
  });

  await prisma.auditLog.create({
    data: { userId: admin.id, action: "Seed", entityName: "System", entityId: "initial", details: { source: "prisma/seed.ts" } },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
