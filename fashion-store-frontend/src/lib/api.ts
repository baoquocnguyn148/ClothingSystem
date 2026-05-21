import apiClient from "@/lib/axios";

export const unwrap = <T>(payload: unknown): T => {
  if (payload && typeof payload === "object" && "data" in (payload as Record<string, unknown>)) {
    return (payload as { data: T }).data;
  }
  return payload as T;
};

export async function getCatalogProducts<T = Record<string, unknown>[]>() {
  const res = await apiClient.get("/catalog/products");
  return unwrap<T>(res.data);
}

export async function getCatalogProduct<T = Record<string, unknown>>(id: string | number) {
  const res = await apiClient.get(`/catalog/products/${id}`);
  return unwrap<T>(res.data);
}

export async function getCatalogCategories<T = Record<string, unknown>[]>() {
  const res = await apiClient.get("/catalog/categories");
  return unwrap<T>(res.data);
}

export async function getOrders<T = Record<string, unknown>[]>() {
  const res = await apiClient.get("/commerce/orders");
  return unwrap<T>(res.data);
}

export async function getWishlist<T = Record<string, unknown>[]>() {
  const res = await apiClient.get("/commerce/wishlist");
  return unwrap<T>(res.data);
}

export async function addWishlist(productId: number) {
  await apiClient.post(`/commerce/wishlist/${productId}`);
}

export async function removeWishlist(productId: number) {
  await apiClient.delete(`/commerce/wishlist/${productId}`);
}

// Admin Banner Management
export async function getAdminBanners<T = Record<string, unknown>[]>() {
  const res = await apiClient.get("/admin/banners");
  return unwrap<T>(res.data);
}

export async function createAdminBanner<T>(banner: Record<string, unknown>) {
  const res = await apiClient.post("/admin/banners", banner);
  return unwrap<T>(res.data);
}

export async function updateAdminBanner<T>(id: number, banner: Record<string, unknown>) {
  const res = await apiClient.put(`/admin/banners/${id}`, banner);
  return unwrap<T>(res.data);
}

export async function deleteAdminBanner(id: number) {
  await apiClient.delete(`/admin/banners/${id}`);
}

// Generic API helpers
export async function getApiData<T>(url: string) {
  const res = await apiClient.get(url);
  return unwrap<T>(res.data);
}

export async function postApiData<T>(url: string, data: Record<string, unknown>) {
  const res = await apiClient.post(url, data);
  return unwrap<T>(res.data);
}

export async function putApiData<T>(url: string, data: Record<string, unknown>) {
  const res = await apiClient.put(url, data);
  return unwrap<T>(res.data);
}

export async function deleteApiData(url: string) {
  await apiClient.delete(url);
}
