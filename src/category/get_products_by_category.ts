import { cafe24, shopNo } from "../config/cafe24_config.js";
import type { DisplayGroup } from "./category_config.js";

interface Cafe24Product {
  product_no: number;
  product_name: string;
  selling?: "T" | "F";
  display?: "T" | "F";
  [key: string]: unknown;
}
interface ProductsResponse {
  products: Cafe24Product[];
}
async function getProductsByCategory(
  categoryNo: number,
  displayGroup: DisplayGroup = 1,
  limit = 20,
  offset = 0,
) {
  try {
    const response = await cafe24.get<ProductsResponse>(
      `/admin/categories/${categoryNo}/products`,
      { params: { shop_no: shopNo, display_group: displayGroup, limit, offset } },
    );
    return response.data.products;
  } catch (error: unknown) {
    throw error;
  }
}

export default getProductsByCategory;
