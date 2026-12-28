import { cafe24, shopNo } from "../config/cafe24_config.js";

interface UpdateProductInput {
  add_category_no?: { category_no: number }[];
  display?: "T" | "F";
  selling?: "T" | "F";
  summary_description?: string;
  description?: string;
  mobile_description?: string;
  separated_mobile_description?: "T" | "F";
  detail_image?: string;
  list_image?: string;
  tiny_image?: string;
  small_image?: string;
}

interface UpdateProductResponse {
  product: { product_no: number };
}

async function updateProduct(
  productNo: number,
  categoryNo?: number | null,
  display?: "T" | "F",
  selling?: "T" | "F",
  summaryDescription?: string,
  description?: string,
  mobileDescription?: string,
  separatedMobileDescription?: "T" | "F",
  detailImage?: string,
  listImage?: string,
  tinyImage?: string,
  smallImage?: string,
): Promise<UpdateProductResponse["product"]> {
  try {
    const response = await cafe24.put<UpdateProductResponse>(`/admin/products/${productNo}`, {
      shop_no: shopNo,
      request: {
        ...(categoryNo !== undefined &&
          categoryNo !== null && { add_category_no: [{ category_no: categoryNo }] }),
        ...(display !== undefined && { display }),
        ...(selling !== undefined && { selling }),
        ...(summaryDescription !== undefined && { summary_description: summaryDescription }),
        ...(description !== undefined && { description }),
        ...(mobileDescription !== undefined && { mobile_description: mobileDescription }),
        ...(separatedMobileDescription !== undefined && {
          separated_mobile_description: separatedMobileDescription,
        }),
        ...(detailImage !== undefined && { detail_image: detailImage }),
        ...(listImage !== undefined && { list_image: listImage }),
        ...(tinyImage !== undefined && { tiny_image: tinyImage }),
        ...(smallImage !== undefined && { small_image: smallImage }),
      } satisfies UpdateProductInput,
    });
    return response.data.product;
  } catch (error: unknown) {
    throw error;
  }
}

export default updateProduct;
