import getProductDetail from "./get_product_detail.js";
import { cafe24, shopNo } from "../config/cafe24_config.js";
import { validateProductNo } from "./product_config.js";

function replaceUrl(html: string, oldUrl: string, newUrl: string): string {
  if (!oldUrl.trim() || !newUrl.trim()) throw new Error("oldUrl and newUrl are required");
  const escaped = oldUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const result = html.replace(new RegExp(escaped, "g"), newUrl);
  if (result === html) throw new Error("The old image URL was not found in the description");
  return result;
}

export async function replaceProductDescriptionImage(
  productNo: number,
  oldUrl: string,
  newUrl: string,
  mobile = false,
): Promise<Record<string, unknown>> {
  validateProductNo(productNo);
  const product = await getProductDetail(productNo);
  const field = mobile ? "mobile_description" : "description";
  const current = product[field];
  if (typeof current !== "string") throw new Error(`${field} is not available for this product`);
  const response = await cafe24.put<{ product: Record<string, unknown> }>(
    `/admin/products/${productNo}`,
    {
      shop_no: shopNo,
      request: { [field]: replaceUrl(current, oldUrl, newUrl) },
    },
  );
  return response.data.product;
}
