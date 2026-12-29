# Cafe24 Product Manager MCP

Cafe24 Admin API를 MCP tool로 제공하는 프로젝트입니다. 상품, 카테고리, 디자인 조회와 상품 이미지·상품 정보 수정을 지원합니다.

## Requirements

- Node.js 20+
- Cafe24 Developers 앱
- Cafe24 쇼핑몰 관리자 권한

## Installation

```bash
npm install
```

## Environment variables

`.env` 파일을 프로젝트 루트에 만들고 다음 값을 설정합니다.

```env
CAFE24_MALL_ID=your_mall_id
CAFE24_SHOP_NO=1
CAFE24_ACCESS_TOKEN=your_access_token

CAFE24_CLIENT_ID=your_client_id
CAFE24_CLIENT_SECRET=your_client_secret
CAFE24_REDIRECT_URI=https://your-domain.example/oauth/callback
```

`CAFE24_SCOPE`는 Cafe24 Developers 앱에 실제로 활성화된 권한과 동일해야 합니다. 권한을 변경한 경우 기존 access token을 재발급해야 합니다.

## Issue an access token

`src/index.ts`는 MCP와 별도로 실행하는 OAuth helper입니다.

```bash
npm run dev
```

실행 순서:

1. Cafe24 authorization URL을 출력합니다.
2. URL을 브라우저에서 엽니다.
3. 발급된 authorization code를 터미널에 입력합니다.
4. Cafe24 token API를 호출합니다.
5. 응답의 `access_token`을 `.env`의 `CAFE24_ACCESS_TOKEN`에 저장합니다.

## Build and run MCP

```bash
npm run build
npm run mcp
```

MCP client에서는 `dist/mcp/server.js`를 실행 파일로 등록합니다.

## Available tools

### Products

| Tool | Description |
| --- | --- |
| `get_products` | Retrieve products with selling status and name filters |
| `search_products_by_name` | Search products by name |
| `get_product_detail` | Retrieve product details |
| `create_product` | Register a new product with Cafe24 |
| `update_product` | Update product information, descriptions, display status, selling status, or images |
| `replace_product_image` | Replace one product image field |
| `replace_product_images` | Replace all representative product image fields |
| `replace_product_additional_image` | Add or replace an additional product image |
| `replace_product_description_image` | Replace an image URL in product description HTML |
| `replace_product_list_thumbnail` | Replace the list thumbnail |
| `replace_product_detail_image` | Replace the product detail image |

### Categories

| Tool | Description |
| --- | --- |
| `get_categories` | Retrieve the category tree |
| `get_products_by_category` | Retrieve products assigned to a category |
| `remove_product_from_category` | Remove a product from a category |

### Design

| Tool | Description |
| --- | --- |
| `get_design_themes` | Retrieve design themes |
| `get_design_page` | Retrieve an HTML or CSS page from a design theme |

Design page update functionality is currently not exposed because Cafe24 restricts that API to authorized clients.

## Product image input

Image replacement tools accept one of the following formats:

```json
{ "dataUri": "data:image/png;base64,..." }
```

```json
{ "filename": "product.png" }
```

```json
{ "url": "https://example.com/product.png" }
```

Files must be placed in the `thumbnail-staging` directory. Only PNG and JPEG images up to 10 MB are accepted.

## Project structure

```text
src/
├─ auth/       OAuth authorization and token handling
├─ category/   Category-related API operations
├─ config/     Environment and Cafe24 client configuration
├─ design/     Design theme and page retrieval
└─ product/    Product and product-image operations

mcp/
├─ server.ts
└─ tools/
   ├─ product_tools.ts
   ├─ category_tools.ts
   └─ design_tools.ts
```

## Validation

```bash
npm run build
npm run lint
```
