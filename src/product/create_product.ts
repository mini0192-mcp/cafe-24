import { cafe24, shopNo } from "../config/cafe24_config.js";

export interface ProductCategoryInput {
  category_no: number;
  recommend?: "T" | "F";
  new?: "T" | "F";
}

export interface CreateProductInput {
  display?: "T" | "F";
  selling?: "T" | "F";
  product_condition?: "N" | "B" | "R" | "U" | "E" | "F" | "S";
  product_used_month?: number;
  add_category_no?: ProductCategoryInput[];
  recommend?: "T" | "F";
  new?: "T" | "F";
  custom_product_code?: string;
  product_name: string;
  eng_product_name?: string;
  supply_product_name?: string;
  internal_product_name?: string;
  model_name?: string;
  price_excluding_tax?: number;
  price?: number;
  retail_price?: number;
  supply_price: number;
  detail_image?: string;
  list_image?: string;
  tiny_image?: string;
  small_image?: string;
  additional_image?: string[];
  description?: string;
  mobile_description?: string;
  separated_mobile_description?: "T" | "F";
  simple_description?: string;
  summary_description?: string;
  payment_info?: string;
  shipping_info?: string;
  exchange_info?: string;
  service_info?: string;
  product_tax_type_text?: string;
  set_product_type?: "C" | "S";
}

interface CreateProductResponse {
  product: Record<string, unknown>;
}

async function createProduct(input: CreateProductInput): Promise<CreateProductResponse["product"]> {
  const response = await cafe24.post<CreateProductResponse>("/admin/products", {
    shop_no: shopNo,
    request: input,
  });

  return response.data.product;
}

export default createProduct;
