import axios, { type AxiosResponse } from "axios";
import { lstat, readFile } from "node:fs/promises";
import path from "node:path";
import { imageMimeType } from "./image_validation.js";
import { cafe24, shopNo } from "../config/cafe24_config.js";
import { validateProductNo } from "./product_config.js";

const IMAGE_STAGING_DIR = path.resolve(process.cwd(), "thumbnail-staging");
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const DATA_URI_PATTERN = /^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/]+={0,2})$/;

export type ProductImageSource =
  | { dataUri: string; filename?: never; url?: never }
  | { filename: string; dataUri?: never; url?: never }
  | { url: string; dataUri?: never; filename?: never };

export type ProductImageField = "detail_image" | "list_image" | "tiny_image" | "small_image";

export interface ReplaceProductImagesResponse {
  product?: { product_no?: number };
  [key: string]: unknown;
}

type Cafe24Post = (
  url: string,
  data: unknown,
) => Promise<AxiosResponse<ReplaceProductImagesResponse>>;

function invalid(message: string): never {
  throw new Error(`Invalid product image input: ${message}`);
}

function validateImageBytes(bytes: Buffer, declaredMime?: string): Buffer {
  if (bytes.length === 0) invalid("image is empty");
  if (bytes.length > MAX_IMAGE_BYTES) invalid(`image exceeds ${MAX_IMAGE_BYTES} bytes`);

  const actualMime = imageMimeType(bytes);
  if (!actualMime) invalid("only PNG and JPEG image files are supported");
  if (declaredMime !== undefined && actualMime !== declaredMime) {
    invalid(`data URI MIME type does not match the image bytes (${actualMime})`);
  }
  return bytes;
}

function decodeDataUri(dataUri: string): Buffer {
  const match = DATA_URI_PATTERN.exec(dataUri);
  if (!match) {
    invalid("expected a base64 data URI with image/png or image/jpeg MIME type");
  }

  const [, mime, encoded] = match;
  if (!mime || !encoded) invalid("base64 data URI is malformed");
  if (encoded.length % 4 !== 0) invalid("base64 data URI is malformed");
  return validateImageBytes(Buffer.from(encoded, "base64"), mime);
}

function validateStagedFilename(filename: string): string {
  if (!filename || path.basename(filename) !== filename || filename === "." || filename === "..") {
    invalid("filename must be a basename in thumbnail-staging; paths are not allowed");
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(filename)) {
    invalid("filename contains unsupported characters");
  }
  if (!/\.(?:png|jpe?g)$/i.test(filename)) {
    invalid("filename must end in .png, .jpg, or .jpeg");
  }

  const resolved = path.resolve(IMAGE_STAGING_DIR, filename);
  if (path.dirname(resolved) !== IMAGE_STAGING_DIR) {
    invalid("filename must stay inside thumbnail-staging");
  }
  return resolved;
}

async function readStagedImage(filename: string): Promise<Buffer> {
  const filePath = validateStagedFilename(filename);
  let directoryStat;
  let fileStat;
  try {
    directoryStat = await lstat(IMAGE_STAGING_DIR);
    fileStat = await lstat(filePath);
  } catch {
    throw new Error("Product image file was not found in thumbnail-staging");
  }
  if (!directoryStat.isDirectory()) throw new Error("Image staging path is not a directory");
  if (fileStat.isSymbolicLink()) throw new Error("Product image symlinks are not allowed");
  if (!fileStat.isFile()) throw new Error("Product image path is not a regular file");
  if (fileStat.size > MAX_IMAGE_BYTES) {
    throw new Error(`Invalid product image input: image exceeds ${MAX_IMAGE_BYTES} bytes`);
  }

  return validateImageBytes(await readFile(filePath));
}

export function productImageStagingDirectory(): string {
  return IMAGE_STAGING_DIR;
}

export async function prepareProductImageData(source: ProductImageSource): Promise<string> {
  const bytes =
    "dataUri" in source
      ? decodeDataUri(source.dataUri)
      : "filename" in source
        ? await readStagedImage(source.filename)
        : await readRemoteImage(source.url);
  const mime = imageMimeType(bytes);
  if (!mime) invalid("only PNG and JPEG image files are supported");
  return `data:${mime};base64,${bytes.toString("base64")}`;
}

async function readRemoteImage(url: string): Promise<Buffer> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    invalid("url must be a valid http(s) URL");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    invalid("url must use http or https");
  }

  const response = await axios.get<ArrayBuffer>(url, {
    responseType: "arraybuffer",
    maxContentLength: MAX_IMAGE_BYTES,
    maxBodyLength: MAX_IMAGE_BYTES,
    validateStatus: (status) => status >= 200 && status < 300,
  });
  const contentType = response.headers["content-type"];
  const declaredMime = typeof contentType === "string" ? contentType.split(";")[0] : undefined;
  return validateImageBytes(Buffer.from(response.data), declaredMime);
}

export async function replaceProductImage(
  productNo: number,
  field: ProductImageField,
  source: ProductImageSource,
  post?: Cafe24Post,
): Promise<ReplaceProductImagesResponse> {
  validateProductNo(productNo);
  const image = await prepareProductImageData(source);
  const request = post ?? (cafe24.post.bind(cafe24) as Cafe24Post);
  const response = await request(`/admin/products/${productNo}/images`, {
    ...(!post ? { shop_no: shopNo } : {}),
    request: { image_upload_type: "B" as const, [field]: image },
  });
  return response.data;
}

export async function replaceProductImages(
  productNo: number,
  source: ProductImageSource,
  post?: Cafe24Post,
): Promise<ReplaceProductImagesResponse> {
  validateProductNo(productNo);

  const image = await prepareProductImageData(source);
  const request = post ?? (cafe24.post.bind(cafe24) as Cafe24Post);
  const response = await request(`/admin/products/${productNo}/images`, {
    ...(!post ? { shop_no: shopNo } : {}),
    request: {
      image_upload_type: "B" as const,
      detail_image: image,
      list_image: image,
      tiny_image: image,
      small_image: image,
    },
  });
  return response.data;
}

export { MAX_IMAGE_BYTES };
