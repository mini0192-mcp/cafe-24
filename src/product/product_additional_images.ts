import type { AxiosResponse } from "axios";
import { prepareProductImageData, type ProductImageSource } from "./replace_product_images.js";
import { cafe24, shopNo } from "../config/cafe24_config.js";
import { validateProductNo } from "./product_config.js";

export interface AdditionalImageResponse {
  additional_image?: unknown;
  [key: string]: unknown;
}

type Cafe24Request = (
  url: string,
  data: unknown,
) => Promise<AxiosResponse<AdditionalImageResponse>>;

async function requestAdditionalImage(
  productNo: number,
  source: ProductImageSource,
  method: "post" | "put",
  request?: Cafe24Request,
): Promise<AdditionalImageResponse> {
  validateProductNo(productNo);
  const image = await prepareProductImageData(source);
  const send = request ?? (method === "put" ? cafe24.put.bind(cafe24) : cafe24.post.bind(cafe24));
  const response = await send(`/admin/products/${productNo}/additionalimages`, {
    ...(!request ? { shop_no: shopNo } : {}),
    request: { additional_image: image },
  });
  return response.data;
}

export function addProductAdditionalImage(
  productNo: number,
  source: ProductImageSource,
  request?: Cafe24Request,
): Promise<AdditionalImageResponse> {
  return requestAdditionalImage(productNo, source, "post", request);
}

export function replaceProductAdditionalImage(
  productNo: number,
  source: ProductImageSource,
  request?: Cafe24Request,
): Promise<AdditionalImageResponse> {
  return requestAdditionalImage(productNo, source, "put", request);
}
