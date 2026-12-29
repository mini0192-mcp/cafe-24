import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import getProductDetail from "../../src/product/get_product_detail.js";
import getProducts from "../../src/product/get_products.js";
import createProduct, { type CreateProductInput } from "../../src/product/create_product.js";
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
  "create_product",
  {
    description: "Register a new product in Cafe24.",
    inputSchema: {
      productName: z.string().trim().min(1).max(250).describe("Product name."),
      supplyPrice: z.number().min(0).max(2147483647).describe("Supply price."),
      price: z.number().min(0).max(2147483647).optional().describe("Selling price."),
      priceExcludingTax: z.number().min(0).max(2147483647).optional(),
      retailPrice: z.number().min(0).max(2147483647).optional(),
      display: z.enum(["T", "F"]).default("F"),
      selling: z.enum(["T", "F"]).default("F"),
      productCondition: z.enum(["N", "B", "R", "U", "E", "F", "S"]).default("N"),
      productUsedMonth: z.number().int().min(0).max(2147483647).optional(),
      categories: z
        .array(
          z.object({
            categoryNo: z.number().int().min(1),
            recommend: z.enum(["T", "F"]).default("F"),
            new: z.enum(["T", "F"]).default("F"),
          }),
        )
        .max(10)
        .optional(),
      customProductCode: z.string().max(40).optional(),
      engProductName: z.string().max(250).optional(),
      supplyProductName: z.string().max(250).optional(),
      internalProductName: z.string().max(50).optional(),
      modelName: z.string().max(100).optional(),
      detailImage: z.string().optional(),
      listImage: z.string().optional(),
      tinyImage: z.string().optional(),
      smallImage: z.string().optional(),
      additionalImages: z.array(z.string().min(1)).max(20).optional(),
      description: z.string().optional(),
      mobileDescription: z.string().optional(),
      separatedMobileDescription: z.enum(["T", "F"]).optional(),
      simpleDescription: z.string().optional(),
      summaryDescription: z.string().max(255).optional(),
      paymentInfo: z.string().optional(),
      shippingInfo: z.string().optional(),
      exchangeInfo: z.string().optional(),
      serviceInfo: z.string().optional(),
      productTaxTypeText: z.string().optional(),
      setProductType: z.enum(["C", "S"]).optional(),
    },
  },
  async ({
    productName,
    supplyPrice,
    price,
    priceExcludingTax,
    retailPrice,
    display,
    selling,
    productCondition,
    productUsedMonth,
    categories,
    customProductCode,
    engProductName,
    supplyProductName,
    internalProductName,
    modelName,
    detailImage,
    listImage,
    tinyImage,
    smallImage,
    additionalImages,
    description,
    mobileDescription,
    separatedMobileDescription,
    simpleDescription,
    summaryDescription,
    paymentInfo,
    shippingInfo,
    exchangeInfo,
    serviceInfo,
    productTaxTypeText,
    setProductType,
  }) => {
    const input: CreateProductInput = {
      product_name: productName,
      supply_price: supplyPrice,
      display,
      selling,
      product_condition: productCondition,
      ...(price !== undefined && { price }),
      ...(priceExcludingTax !== undefined && { price_excluding_tax: priceExcludingTax }),
      ...(retailPrice !== undefined && { retail_price: retailPrice }),
      ...(productUsedMonth !== undefined && { product_used_month: productUsedMonth }),
      ...(categories !== undefined && {
        add_category_no: categories.map(({ categoryNo, recommend, new: isNew }) => ({
          category_no: categoryNo,
          recommend,
          new: isNew,
        })),
      }),
      ...(customProductCode !== undefined && { custom_product_code: customProductCode }),
      ...(engProductName !== undefined && { eng_product_name: engProductName }),
      ...(supplyProductName !== undefined && { supply_product_name: supplyProductName }),
      ...(internalProductName !== undefined && { internal_product_name: internalProductName }),
      ...(modelName !== undefined && { model_name: modelName }),
      ...(detailImage !== undefined && { detail_image: detailImage }),
      ...(listImage !== undefined && { list_image: listImage }),
      ...(tinyImage !== undefined && { tiny_image: tinyImage }),
      ...(smallImage !== undefined && { small_image: smallImage }),
      ...(additionalImages !== undefined && { additional_image: additionalImages }),
      ...(description !== undefined && { description }),
      ...(mobileDescription !== undefined && { mobile_description: mobileDescription }),
      ...(separatedMobileDescription !== undefined && {
        separated_mobile_description: separatedMobileDescription,
      }),
      ...(simpleDescription !== undefined && { simple_description: simpleDescription }),
      ...(summaryDescription !== undefined && { summary_description: summaryDescription }),
      ...(paymentInfo !== undefined && { payment_info: paymentInfo }),
      ...(shippingInfo !== undefined && { shipping_info: shippingInfo }),
      ...(exchangeInfo !== undefined && { exchange_info: exchangeInfo }),
      ...(serviceInfo !== undefined && { service_info: serviceInfo }),
      ...(productTaxTypeText !== undefined && { product_tax_type_text: productTaxTypeText }),
      ...(setProductType !== undefined && { set_product_type: setProductType }),
    };

    return {
      content: [{ type: "text", text: JSON.stringify(await createProduct(input), null, 2) }],
    };
  },
);

server.registerTool(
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
