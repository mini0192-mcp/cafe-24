import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import getCategories from "../../src/category/get_categories.js";
import getProductsByCategory from "../../src/category/get_products_by_category.js";
import removeProductFromCategory from "../../src/category/remove_product_from_category.js";

export function registerCategoryTools(server: McpServer): void {server.registerTool(
  "get_products_by_category",
  {
    description: "Cafe24 API operation.",
    inputSchema: {
      categoryNo: z.number().int().min(1).describe("Input parameter."),
      displayGroup: z
        .union([z.literal(1), z.literal(2), z.literal(3)])
        .default(1)
        .describe("Input parameter."),
      limit: z.number().int().min(1).max(50000).default(20).describe("Input parameter."),
      offset: z.number().int().min(0).default(0).describe("Input parameter."),
    },
  },
  async ({ categoryNo, displayGroup, limit, offset }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(
          await getProductsByCategory(categoryNo, displayGroup, limit, offset),
          null,
          2,
        ),
      },
    ],
  }),
);


server.registerTool(
  "remove_product_from_category",
  {
    description: "Cafe24 API operation.",
    inputSchema: {
      productNo: z.number().int().min(1).describe("Input parameter."),
      categoryNo: z.number().int().min(1).describe("Input parameter."),
      displayGroup: z
        .union([z.literal(1), z.literal(2), z.literal(3)])
        .default(1)
        .describe("Input parameter."),
    },
  },
  async ({ productNo, categoryNo, displayGroup }) => ({
    content: [
      {
        type: "text",
        text: JSON.stringify(
          await removeProductFromCategory(categoryNo, productNo, displayGroup),
          null,
          2,
        ),
      },
    ],
  }),
);


server.registerTool(
  "get_categories",
  { description: "Cafe24 API operation." },
  async () => ({
    content: [{ type: "text", text: JSON.stringify(await getCategories(), null, 2) }],
  }),
);

}
