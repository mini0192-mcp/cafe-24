import { cafe24, shopNo } from "../config/cafe24_config.js";

interface ProductDetailResponse {
  product: Record<string, unknown>;
}

async function getProductDetail(productNo: number) {
  try {
    const response = await cafe24.get<ProductDetailResponse>(`/admin/products/${productNo}`, {
      params: { shop_no: shopNo },
    });
    return response.data.product;
  } catch (error: unknown) {
    throw error;
  }
}

export default getProductDetail;
