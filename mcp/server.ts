import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerCategoryTools } from "./tools/category_tools.js";
import { registerDesignTools } from "./tools/design_tools.js";
import { registerProductTools } from "./tools/product_tools.js";

const server = new McpServer({ name: "cafe24-product-manager", version: "1.0.1" });

registerProductTools(server);
registerCategoryTools(server);
registerDesignTools(server);

await server.connect(new StdioServerTransport());
