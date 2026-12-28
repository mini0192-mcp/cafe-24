import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import getProductDetail from "../../src/product/get_product_detail.js";
import getProducts from "../../src/product/get_products.js";
import updateProduct from "../../src/product/update_product.js";
import { replaceProductDescriptionImage } from "../../src/product/replace_description_image.js";
import {
  replaceProductDetailImage,
  replaceProductListThumbnail,
  type ThumbnailSource,
} from "../../src/product/replace_thumbnail.js";
import {
  replaceProductImage,
  replaceProductImages,
  type ProductImageField,
  type ProductImageSource,
} from "../../src/product/replace_product_images.js";
import {
  addProductAdditionalImage,
  replaceProductAdditionalImage,
} from "../../src/product/product_additional_images.js";

export function registerProductTools(server: McpServer): void {server.registerTool(
  "get_products",
  {
    description: "Cafe24 API operation.",
    inputSchema: {
      selling: z.enum(["T", "F"]).optional().describe("Input parameter."),
      productName: z.string().trim().min(1).nullable().optional().describe("Input parameter."),
      limit: z.number().int().min(1).max(100).optional().describe("Input parameter."),
      offset: z.number().int().min(0).default(0).describe("Input parameter."),
    },
  },
  async ({ selling, productName, limit, offset }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(await getProducts(selling, productName, limit, offset), null, 2),
      },
    ],
  }),
);


server.registerTool(
  "search_products_by_name",
  {
    description: "Cafe24 API operation.",
    inputSchema: {
      productName: z.string().trim().min(1).describe("Input parameter."),
      limit: z.number().int().min(1).max(100).default(20).describe("Input parameter."),
    },
  },
  async ({ productName, limit }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(await getProducts(undefined, productName, limit), null, 2),
      },
    ],
  }),
);


server.registerTool(
  "get_product_detail",
  {
    description: "Cafe24 API operation.",
    inputSchema: { productNo: z.number().int().min(1).describe("Input parameter.") },
  },
  async ({ productNo }) => ({
    content: [{ type: "text", text: JSON.stringify(await getProductDetail(productNo), null, 2) }],
  }),
);


server.registerTool(
  "update_product",
  {
    description: "Cafe24 API operation.",
    inputSchema: {
      productNo: z.number().int().min(1).describe("Input parameter."),
      categoryNo: z.number().int().min(2).nullable().optional().describe("Input parameter."),
      display: z.enum(["T", "F"]).optional().describe("Input parameter."),
      selling: z.enum(["T", "F"]).optional().describe("Input parameter."),
      summaryDescription: z.string().max(255).optional().describe("Input parameter."),
      description: z.string().optional().describe("Input parameter."),
      mobile_description: z.string().optional().describe("Input parameter."),
      separated_mobile_description: z
        .enum(["T", "F"])
        .optional()
        .describe("Input parameter."),
      detail_image: z.string().optional().describe("Input parameter."),
      list_image: z.string().optional().describe("Input parameter."),
      tiny_image: z.string().optional().describe("Input parameter."),
      small_image: z.string().optional().describe("Input parameter."),
    },
  },
  async ({
    productNo,
    categoryNo,
    display,
    selling,
    summaryDescription,
    description,
    mobile_description,
    separated_mobile_description,
    detail_image,
    list_image,
    tiny_image,
    small_image,
  }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(
          await updateProduct(
            productNo,
            categoryNo,
            display,
            selling,
            summaryDescription,
            description,
            mobile_description,
            separated_mobile_description,
            detail_image,
            list_image,
            tiny_image,
            small_image,
          ),
          null,
          2,
        ),
      },
    ],
  }),
);


server.registerTool(
  "replace_product_image",
  {
    description:
      "Cafe24 API operation.",
    inputSchema: {
      productNo: z.number().int().min(1),
      field: z.enum(["detail_image", "list_image", "tiny_image", "small_image"]),
      source: z.union([
        z.object({ dataUri: z.string().min(1) }).strict(),
        z.object({ filename: z.string().min(1) }).strict(),
        z.object({ url: z.string().url() }).strict(),
      ]),
    },
  },
  async ({ productNo, field, source }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(
          await replaceProductImage(
            productNo,
            field as ProductImageField,
            source as ProductImageSource,
          ),
          null,
          2,
        ),
      },
    ],
  }),
);


server.registerTool(
  "replace_product_additional_image",
  {
    description:
      "Cafe24 API operation.",
    inputSchema: {
      productNo: z.number().int().min(1),
      operation: z.enum(["add", "replace"]).default("replace"),
      source: z.union([
        z.object({ dataUri: z.string().min(1) }).strict(),
        z.object({ filename: z.string().min(1) }).strict(),
        z.object({ url: z.string().url() }).strict(),
      ]),
    },
  },
  async ({ productNo, operation, source }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(
          await (operation === "add" ? addProductAdditionalImage : replaceProductAdditionalImage)(
            productNo,
            source as ProductImageSource,
          ),
          null,
          2,
        ),
      },
    ],
  }),
);


server.registerTool(
  "replace_product_description_image",
  {
    description: "Cafe24 API operation.",
    inputSchema: {
      productNo: z.number().int().min(1),
      oldUrl: z.string().min(1),
      newUrl: z.string().url(),
      mobile: z.boolean().default(false).describe("Input parameter."),
    },
  },
  async ({ productNo, oldUrl, newUrl, mobile }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(
          await replaceProductDescriptionImage(productNo, oldUrl, newUrl, mobile),
          null,
          2,
        ),
      },
    ],
  }),
);


server.registerTool(
  "replace_product_list_thumbnail",
  {
    description:
      "Cafe24 API operation.",
    inputSchema: {
      productNo: z.number().int().min(1).describe("Input parameter."),
      source: z
        .union([
          z
            .object({
              dataUri: z
                .string()
                .min(1)
                .describe("Input parameter."),
            })
            .strict(),
          z
            .object({
              filename: z
                .string()
                .min(1)
                .describe("Input parameter."),
            })
            .strict(),
        ])
        .describe("Input parameter."),
    },
  },
  async ({ productNo, source }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(
          await replaceProductListThumbnail(productNo, source as ThumbnailSource),
          null,
          2,
        ),
      },
    ],
  }),
);


server.registerTool(
  "replace_product_detail_image",
  {
    description:
      "Cafe24 API operation.",
    inputSchema: {
      productNo: z.number().int().min(1).describe("Input parameter."),
      source: z
        .union([
          z
            .object({
              dataUri: z
                .string()
                .min(1)
                .describe("Input parameter."),
            })
            .strict(),
          z
            .object({
              filename: z
                .string()
                .min(1)
                .describe("Input parameter."),
            })
            .strict(),
        ])
        .describe("Input parameter."),
    },
  },
  async ({ productNo, source }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(
          await replaceProductDetailImage(productNo, source as ThumbnailSource),
          null,
          2,
        ),
      },
    ],
  }),
);


server.registerTool(
  "replace_product_images",
  {
    description:
      "Cafe24 API operation.",
    inputSchema: {
      productNo: z.number().int().min(1).describe("Input parameter."),
      source: z
        .union([
          z
            .object({
              dataUri: z
                .string()
                .min(1)
                .describe("Input parameter."),
            })
            .strict(),
          z
            .object({
              filename: z
                .string()
                .min(1)
                .describe("Input parameter."),
            })
            .strict(),
        ])
        .describe("Input parameter."),
    },
  },
  async ({ productNo, source }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(
          await replaceProductImages(productNo, source as ProductImageSource),
          null,
          2,
        ),
      },
    ],
  }),
);

}
