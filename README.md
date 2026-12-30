# Cafe24 Admin API MCP Server

An open-source [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server for managing Cafe24 products, categories, images, and design resources through the Cafe24 Admin API.

## Features

- Read, create, and update products
- Search products by name or category
- Manage product images and thumbnails
- Read category trees and design themes/pages
- OAuth 2.0 authentication for Cafe24 Admin API
- Stdio transport for MCP clients

## Requirements

- Node.js 20 or newer
- A Cafe24 Developers application
- Cafe24 store administrator access
- The API permissions required by the tools you plan to use

## Installation

```bash
git clone <repository-url>
cd <repository-directory>
npm install
```

## Configuration

Copy the example environment file and fill in your own values:

```bash
copy .env.example .env
```

On macOS or Linux, use `cp .env.example .env` instead.

```env
CAFE24_MALL_ID=your-mall-id
CAFE24_SHOP_NO=1
CAFE24_CLIENT_ID=your-client-id
CAFE24_CLIENT_SECRET=your-client-secret
CAFE24_REDIRECT_URI=https://your-domain.example/oauth/callback
CAFE24_ACCESS_TOKEN=your-access-token
CAFE24_SCOPE=mall.read_category,mall.read_product,mall.write_product,mall.read_design
```

Create the OAuth application in Cafe24 Developers and register the exact same `CAFE24_REDIRECT_URI`. Never commit `.env` or real credentials to the repository.

## Getting an access token

Run the OAuth setup helper:

```bash
npm run setting
```

Open the printed authorization URL, approve access, and enter the authorization code in the terminal. The helper saves the new access token to `.env`.

Cafe24 access tokens are short-lived. If an API call returns `401 Unauthorized`, issue a new token with `npm run setting` and restart the MCP server so it loads the new token.

## Build and run

```bash
npm run build
npm run mcp
```

The built MCP entry point is `dist/mcp/server.js`. Configure your MCP client to launch that file with Node and set the repository directory as the working directory. For example:

```json
{
  "mcpServers": {
    "cafe24": {
      "command": "node",
      "args": ["/absolute/path/to/project/dist/mcp/server.js"],
      "cwd": "/absolute/path/to/project"
    }
  }
}
```

## Available tools

### Products

| Tool | Description |
| --- | --- |
| `get_products` | List products with optional filters. |
| `search_products_by_name` | Search products by name. |
| `get_product_detail` | Read product details. |
| `create_product` | Create a product. |
| `update_product` | Update product information and status. |
| `replace_product_image` | Replace one product image field. |
| `replace_product_images` | Replace representative product images. |
| `replace_product_additional_image` | Add or replace an additional image. |
| `replace_product_description_image` | Replace an image URL in product HTML. |
| `replace_product_list_thumbnail` | Replace a list thumbnail. |
| `replace_product_detail_image` | Replace a detail image. |

### Categories

| Tool | Description |
| --- | --- |
| `get_categories` | Read the category hierarchy. |
| `get_products_by_category` | List products in a category. |
| `remove_product_from_category` | Remove a product from a category. |

### Design

| Tool | Description |
| --- | --- |
| `get_design_themes` | List available design themes. |
| `get_design_page` | Read an HTML or CSS page from a theme. |

Design updates are not included because Cafe24 restricts the relevant API to eligible applications.

## Product image inputs

Image tools accept one of the following source formats:

```json
{ "dataUri": "data:image/png;base64,..." }
```

```json
{ "filename": "product.png" }
```

```json
{ "url": "https://example.com/product.png" }
```

Local files must be placed in `thumbnail-staging`. PNG and JPEG files up to 10 MB are supported.

## Development and tests

```bash
npm run build
npm run lint
npm run test:connection
npm run test:mcp
```

`test:connection` checks a direct Cafe24 API request. `test:mcp` starts the built MCP server, performs the MCP initialization handshake, lists tools, and calls `get_products` through MCP.

## Project structure

```text
src/
├── auth/       OAuth authorization and token handling
├── category/   Category API operations
├── config/     Environment and Cafe24 client configuration
├── design/     Design API operations
└── product/    Product and image operations

mcp/
├── server.ts   MCP server entry point
└── tools/      MCP tool definitions

test/           Direct API and MCP connection tests
```

## Security

- Keep `.env` private and do not commit it.
- Do not paste access tokens, client secrets, or authorization codes into issues or logs.
- Use the smallest set of Cafe24 scopes required by your application.
- Restart long-running MCP processes after changing `.env`.

## License

This project is released under the license specified in `package.json`.
