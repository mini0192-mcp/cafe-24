import { cafe24, shopNo } from "../config/cafe24_config.js";
import type { DisplayGroup } from "./category_config.js";

async function removeProductFromCategory(
  categoryNo: number,
  productNo: number,
  displayGroup: DisplayGroup = 1,
) {
  try {
    const response = await cafe24.delete(`/admin/categories/${categoryNo}/products/${productNo}`, {
      params: { shop_no: shopNo, display_group: displayGroup },
    });
    return response.data.product;
  } catch (error: unknown) {
    throw error;
  }
}

export default removeProductFromCategory;
