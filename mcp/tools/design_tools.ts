import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getThemePage, getThemes } from "../../src/design/design.js";

export function registerDesignTools(server: McpServer): void {server.registerTool(
  "get_design_themes",
  {
    description: "Cafe24 API operation.",
    inputSchema: {
      limit: z.number().int().min(1).max(100).default(100),
      offset: z.number().int().min(0).default(0),
    },
  },
  async ({ limit, offset }) => ({
    content: [{ type: "text", text: JSON.stringify(await getThemes(limit, offset), null, 2) }],
  }),
);


server.registerTool(
  "get_design_page",
  {
    description: "Cafe24 API operation.",
    inputSchema: {
      skinNo: z.number().int().min(1),
      path: z.string().min(1).describe("Input parameter."),
    },
  },
  async ({ skinNo, path }) => ({
    content: [{ type: "text", text: JSON.stringify(await getThemePage(skinNo, path), null, 2) }],
  }),
);

}
