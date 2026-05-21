import type { Metadata } from "next";

type ProductMeta = {
  name?: string;
  description?: string;
};

async function getProduct(slugOrId: string): Promise<ProductMeta | null> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  try {
    const res = await fetch(`${baseUrl}/api/catalog/products/${encodeURIComponent(slugOrId)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? json;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slugOrId: string }> }): Promise<Metadata> {
  const { slugOrId } = await params;
  const product = await getProduct(slugOrId);
  const title = product?.name ? `${product.name} | BN STORE` : "Sản phẩm | BN STORE";
  const description = product?.description || (product?.name ? `Khám phá ${product.name} tại BN STORE.` : "Thời trang cao cấp BN STORE.");

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

export default function ProductDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
