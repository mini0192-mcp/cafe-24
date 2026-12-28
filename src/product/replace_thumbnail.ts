import { type AxiosResponse } from "axios";
import { lstat, readFile } from "node:fs/promises";
import path from "node:path";
import { imageMimeType } from "./image_validation.js";
import { cafe24, shopNo } from "../config/cafe24_config.js";
import { validateProductNo } from "./product_config.js";

const THUMBNAIL_STAGING_DIR = path.resolve(process.cwd(), "thumbnail-staging");
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const DATA_URI_PATTERN = /^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/]+={0,2})$/;

export type ThumbnailSource =
  { dataUri: string; filename?: never } | { filename: string; dataUri?: never };

export interface ReplaceThumbnailResponse {
  product?: { product_no?: number };
  [key: string]: unknown;
}

type Cafe24Post = (url: string, data: unknown) => Promise<AxiosResponse<ReplaceThumbnailResponse>>;
type ProductImageField = "detail_image" | "list_image";

function invalid(message: string): never {
  throw new Error(`Invalid thumbnail input: ${message}`);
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
  const bytes = Buffer.from(encoded, "base64");
  return validateImageBytes(bytes, mime);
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

  const resolved = path.resolve(THUMBNAIL_STAGING_DIR, filename);
  if (path.dirname(resolved) !== THUMBNAIL_STAGING_DIR) {
    invalid("filename must stay inside thumbnail-staging");
  }
  return resolved;
}

async function readStagedImage(filename: string): Promise<Buffer> {
  const filePath = validateStagedFilename(filename);
  let directoryStat;
  let fileStat;
  try {
    directoryStat = await lstat(THUMBNAIL_STAGING_DIR);
    fileStat = await lstat(filePath);
  } catch {
    throw new Error("Thumbnail file was not found in thumbnail-staging");
  }
  if (!directoryStat.isDirectory()) throw new Error("Thumbnail staging path is not a directory");
  if (fileStat.isSymbolicLink()) throw new Error("Thumbnail symlinks are not allowed");
  if (!fileStat.isFile()) throw new Error("Thumbnail path is not a regular file");
  if (fileStat.size > MAX_IMAGE_BYTES) {
    throw new Error(`Invalid thumbnail input: image exceeds ${MAX_IMAGE_BYTES} bytes`);
  }

  return validateImageBytes(await readFile(filePath));
}

export function thumbnailStagingDirectory(): string {
  return THUMBNAIL_STAGING_DIR;
}

export async function prepareThumbnailData(source: ThumbnailSource): Promise<string> {
  const bytes =
    "dataUri" in source ? decodeDataUri(source.dataUri) : await readStagedImage(source.filename);
  const mime = imageMimeType(bytes);
  if (!mime) invalid("only PNG and JPEG image files are supported");
  return `data:${mime};base64,${bytes.toString("base64")}`;
}

export async function replaceProductListThumbnail(
  productNo: number,
  source: ThumbnailSource,
  post?: Cafe24Post,
): Promise<ReplaceThumbnailResponse> {
  return replaceProductImage(productNo, source, "list_image", post);
}

export async function replaceProductDetailImage(
  productNo: number,
  source: ThumbnailSource,
  post?: Cafe24Post,
): Promise<ReplaceThumbnailResponse> {
  return replaceProductImage(productNo, source, "detail_image", post);
}

export async function replaceProductImages(
  productNo: number,
  source: ThumbnailSource,
  post?: Cafe24Post,
): Promise<ReplaceThumbnailResponse> {
  validateProductNo(productNo);

  const image = await prepareThumbnailData(source);
  const request = post ?? (cafe24.post.bind(cafe24) as Cafe24Post);
  const response = await request(`/admin/products/${productNo}/images`, {
    ...(!post ? { shop_no: shopNo } : {}),
    request: {
      image_upload_type: "B" as const,
      list_image: image,
      detail_image: image,
      tiny_image: image,
      small_image: image,
    },
  });
  return response.data;
}

async function replaceProductImage(
  productNo: number,
  source: ThumbnailSource,
  field: ProductImageField,
  post?: Cafe24Post,
): Promise<ReplaceThumbnailResponse> {
  validateProductNo(productNo);

  const image = await prepareThumbnailData(source);
  const request = post ?? (cafe24.post.bind(cafe24) as Cafe24Post);
  const requestBody = {
    ...(!post ? { shop_no: shopNo } : {}),
    request: {
      image_upload_type: "B" as const,
      [field]: image,
    },
  };
  const response = await request(`/admin/products/${productNo}/images`, {
    ...requestBody,
  });
  return response.data;
}

export { MAX_IMAGE_BYTES };
