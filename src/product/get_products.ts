import { cafe24, shopNo } from "../config/cafe24_config.js";

interface Cafe24Product {
  product_no: number;
  product_name: string;
  summary_description?: string;
  description?: string;
  mobile_description?: string;
  separated_mobile_description?: "T" | "F";
  detail_image?: string;
  list_image?: string;
  tiny_image?: string;
  small_image?: string;
  category?: number[];
}
interface ProductsResponse {
  products: Cafe24Product[];
}
type SellingFilter = "T" | "F";

async function getProducts(
  selling?: SellingFilter,
  productName?: string | null,
  limit = 20,
  offset = 0,
) {
  try {
    const response = await cafe24.get<ProductsResponse>("/admin/products", {
      params: {
        shop_no: shopNo,
        limit,
        offset,
        fields:
          "product_no,product_name,summary_description,description,mobile_description,separated_mobile_description,detail_image,list_image,tiny_image,small_image,category",
        ...(selling !== undefined && { selling }),
        ...(productName !== undefined &&
          productName !== null &&
          productName.trim() !== "" && { product_name: [productName] }),
      },
    });
    return response.data.products;
  } catch (error: unknown) {
    throw error;
  }
}

export default getProducts;
