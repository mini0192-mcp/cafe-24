package cafe24

import (
	"bufio"
	"encoding/json"
	"fmt"
	"io"
)

type jsonRPC struct {
	JSONRPC string         `json:"jsonrpc"`
	ID      any            `json:"id,omitempty"`
	Method  string         `json:"method"`
	Params  map[string]any `json:"params"`
}

var toolNames = []string{
	"create_product",
	"get_products",
	"search_products_by_name",
	"get_product_detail",
	"update_product",
	"replace_product_image",
	"replace_product_images",
	"replace_product_additional_image",
	"replace_product_description_image",
	"replace_product_list_thumbnail",
	"replace_product_detail_image",
	"get_categories",
	"get_products_by_category",
	"remove_product_from_category",
	"get_design_themes",
	"get_design_page",
}

func Tools() []map[string]any {
	tools := make([]map[string]any, 0, len(toolNames))
	for _, name := range toolNames {
		tools = append(tools, map[string]any{
			"name":        name,
			"description": "Cafe24 API operation.",
			"inputSchema": map[string]any{
				"type":                 "object",
				"additionalProperties": true,
			},
		})
	}
	return tools
}

func rpcResponse(id any, result any) map[string]any {
	return map[string]any{
		"jsonrpc": "2.0",
		"id":      id,
		"result":  result,
	}
}

func rpcError(id any, err error) map[string]any {
	return map[string]any{
		"jsonrpc": "2.0",
		"id":      id,
		"error": map[string]any{
			"code":    -32000,
			"message": err.Error(),
		},
	}
}

func (c *Client) callTool(name string, args map[string]any) (any, error) {
	switch name {
	case "get_products", "search_products_by_name":
		return c.products(args)
	case "get_product_detail":
		return c.productDetail(num(args, "productNo"))
	case "create_product":
		return c.createProduct(args)
	case "update_product":
		return c.updateProduct(args)
	case "get_categories":
		return c.categories(1)
	case "get_products_by_category":
		return c.productsByCategory(args)
	case "remove_product_from_category":
		return c.removeProductFromCategory(args)
	case "get_design_themes":
		return c.themes(args)
	case "get_design_page":
		return c.themePage(args)
	case "replace_product_description_image":
		return c.replaceDescription(args)
	case "replace_product_list_thumbnail",
		"replace_product_detail_image",
		"replace_product_images",
		"replace_product_image",
		"replace_product_additional_image":
		return c.replaceImage(name, args)
	default:
		return nil, fmt.Errorf("unknown tool: %s", name)
	}
}

func initializeResponse(id any) map[string]any {
	return rpcResponse(id, map[string]any{
		"protocolVersion": "2025-06-18",
		"capabilities": map[string]any{
			"tools": map[string]any{},
		},
		"serverInfo": map[string]any{
			"name":    "cafe24-product-manager",
			"version": "1.0.1",
		},
	})
}

func toolCallResponse(client *Client, request jsonRPC) map[string]any {
	name, _ := request.Params["name"].(string)
	args, _ := request.Params["arguments"].(map[string]any)
	result, err := client.callTool(name, args)
	if err != nil {
		return rpcError(request.ID, err)
	}

	data, err := json.Marshal(result)
	if err != nil {
		return rpcError(request.ID, err)
	}
	return rpcResponse(request.ID, map[string]any{
		"content": []map[string]any{
			{
				"type": "text",
				"text": string(data),
			},
		},
	})
}

func Serve(client *Client, input io.Reader, output io.Writer) error {
	scanner := bufio.NewScanner(input)
	encoder := json.NewEncoder(output)

	for scanner.Scan() {
		var request jsonRPC
		if err := json.Unmarshal(scanner.Bytes(), &request); err != nil {
			continue
		}

		var response map[string]any
		switch request.Method {
		case "initialize":
			response = initializeResponse(request.ID)
		case "notifications/initialized":
			continue
		case "tools/list":
			response = rpcResponse(request.ID, map[string]any{
				"tools": Tools(),
			})
		case "tools/call":
			response = toolCallResponse(client, request)
		default:
			response = rpcError(request.ID, fmt.Errorf("method not found: %s", request.Method))
		}

		if err := encoder.Encode(response); err != nil {
			return err
		}
	}

	return scanner.Err()
}
