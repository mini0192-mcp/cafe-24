
# Cafe24 Product Manager MCP

A Model Context Protocol (MCP) server that provides access to the Cafe24 Admin API.

This project supports product management, category management, design retrieval, and updates to product information and images.

## Requirements

- Node.js 20 or later
- Cafe24 Developers application
- Cafe24 store administrator permissions

## Installation

Install the project dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root directory and configure the following variables:

```env
CAFE24_MALL_ID=your_mall_id
CAFE24_SHOP_NO=1
CAFE24_ACCESS_TOKEN=your_access_token

CAFE24_CLIENT_ID=your_client_id
CAFE24_CLIENT_SECRET=your_client_secret
CAFE24_REDIRECT_URI=https://your-domain.example/oauth/callback
```

The `CAFE24_SCOPE` value must match the permissions enabled for your application in Cafe24 Developers.

If you modify the application's permissions, you must obtain a new access token with the updated scopes.

## Access Token Setup

The OAuth helper in `src/index.ts` runs independently of the MCP server.

Start the OAuth helper:

```bash
npm run dev
```

Follow these steps to obtain an access token:

1. Run the command to generate a Cafe24 authorization URL.
2. Open the authorization URL in your browser.
3. Complete the authorization process and enter the authorization code in your terminal.
4. The helper exchanges the authorization code for an access token using the Cafe24 Token API.
5. Copy the returned `access_token` into the `CAFE24_ACCESS_TOKEN` variable in your `.env` file.

## Build and Run

Build the project:

```bash
npm run build
```

Start the MCP server:

```bash
npm run mcp
```

When configuring an MCP client, register `dist/mcp/server.js` as the server entry point.

## Available MCP Tools

### Product Management

| Tool | Description |
| --- | --- |
| `get_products` | Retrieve products with optional name and selling-status filters. |
| `search_products_by_name` | Search for products by name. |
| `get_product_detail` | Retrieve detailed information about a product. |
| `create_product` | Create a new product in Cafe24. |
| `update_product` | Update product information, descriptions, display status, selling status, and images. |
| `replace_product_image` | Replace a specific product image field. |
| `replace_product_images` | Replace all representative product image fields. |
| `replace_product_additional_image` | Add or replace an additional product image. |
| `replace_product_description_image` | Replace an image URL within the product description HTML. |
| `replace_product_list_thumbnail` | Replace a product's list thumbnail image. |
| `replace_product_detail_image` | Replace a product's detail image. |

### Category Management

| Tool | Description |
| --- | --- |
| `get_categories` | Retrieve the category hierarchy. |
| `get_products_by_category` | Retrieve products assigned to a specific category. |
| `remove_product_from_category` | Remove a product from a category. |

### Design Management

| Tool | Description |
| --- | --- |
| `get_design_themes` | Retrieve available design themes. |
| `get_design_page` | Retrieve an HTML or CSS page from a design theme. |

**Note:** Design page modification is not currently supported because Cafe24 restricts access to the design update API to authorized clients.

## Product Image Input

Image replacement tools accept the following input formats.

### Base64 Data URI

```json
{
  "dataUri": "data:image/png;base64,..."
}
```

### Local File

```json
{
  "filename": "product.png"
}
```

### Remote URL

```json
{
  "url": "https://example.com/product.png"
}
```

### Image Requirements

- Local image files must be placed in the `thumbnail-staging` directory.
- Supported image formats: PNG and JPEG.
- Maximum image size: 10 MB per file.

## Project Structure

```text
src/
├── auth/          # OAuth authorization and token handling
├── category/      # Category management and API operations
├── config/        # Environment settings and Cafe24 client configuration
├── design/        # Design theme and page retrieval
└── product/       # Product management and image operations

mcp/
├── server.ts      # MCP server entry point
└── tools/
    ├── product_tools.ts
    ├── category_tools.ts
    └── design_tools.ts
```

## Validation

Run the following commands to validate the project.

### Build Check

```bash
npm run build
```

### Lint Check

```bash
npm run lint
```

Both commands should complete successfully before deploying or running the MCP server in production.

## API Permissions

The MCP server requires the appropriate Cafe24 Admin API permissions for each operation.

Ensure that:

- The Cafe24 Developers application has the required API scopes.
- The configured access token includes those scopes.
- The store administrator has sufficient permissions.
- A new access token is issued whenever the application's authorization scopes change.

## Limitations

- Design pages can be retrieved but cannot currently be modified through this MCP server.
- Product image uploads are limited to PNG and JPEG files up to 10 MB.
- API operations depend on the permissions granted to the Cafe24 Developers application.
