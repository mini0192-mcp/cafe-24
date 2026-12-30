package cafe24

import (
	"fmt"
	"strings"
)

var productFields = map[string]string{
	"price":                      "price",
	"priceExcludingTax":          "price_excluding_tax",
	"retailPrice":                "retail_price",
	"productUsedMonth":           "product_used_month",
	"customProductCode":          "custom_product_code",
	"engProductName":             "eng_product_name",
	"supplyProductName":          "supply_product_name",
	"internalProductName":        "internal_product_name",
	"modelName":                  "model_name",
	"detailImage":                "detail_image",
	"listImage":                  "list_image",
	"tinyImage":                  "tiny_image",
	"smallImage":                 "small_image",
	"additionalImages":           "additional_image",
	"description":                "description",
	"mobileDescription":          "mobile_description",
	"separatedMobileDescription": "separated_mobile_description",
	"simpleDescription":          "simple_description",
	"summaryDescription":         "summary_description",
	"paymentInfo":                "payment_info",
	"shippingInfo":               "shipping_info",
	"exchangeInfo":               "exchange_info",
	"serviceInfo":                "service_info",
	"productTaxTypeText":         "product_tax_type_text",
	"setProductType":             "set_product_type",
}

var updateProductFields = map[string]string{
	"display":                      "display",
	"selling":                      "selling",
	"summaryDescription":           "summary_description",
	"description":                  "description",
	"mobile_description":           "mobile_description",
	"separated_mobile_description": "separated_mobile_description",
	"detail_image":                 "detail_image",
	"list_image":                   "list_image",
	"tiny_image":                   "tiny_image",
	"small_image":                  "small_image",
}

func (c *Client) products(args map[string]any) (any, error) {
	query := c.query(map[string]string{
		"limit":  intstr(args, "limit", "20"),
		"offset": intstr(args, "offset", "0"),
	})
	if selling, ok := args["selling"].(string); ok {
		query.Set("selling", selling)
	}
	if name := str(args, "productName"); strings.TrimSpace(name) != "" {
		query.Add("product_name", name)
	}
	result, err := c.request("GET", "/admin/products", query, nil)
	if err != nil {
		return nil, err
	}
	return result["products"], nil
}

func (c *Client) productDetail(productNo int) (any, error) {
	path := fmt.Sprintf("/admin/products/%d", productNo)
	result, err := c.request("GET", path, c.query(nil), nil)
	if err != nil {
		return nil, err
	}
	return result["product"], nil
}

func (c *Client) createProduct(args map[string]any) (any, error) {
	request := map[string]any{
		"product_name":      args["productName"],
		"supply_price":      args["supplyPrice"],
		"display":           defaultValue(args, "display", "F"),
		"selling":           defaultValue(args, "selling", "F"),
		"product_condition": defaultValue(args, "productCondition", "N"),
	}
	for input, output := range productFields {
		if value, ok := args[input]; ok {
			request[output] = value
		}
	}
	if categories, ok := args["categories"].([]any); ok {
		var mapped []any
		for _, item := range categories {
			if category, ok := item.(map[string]any); ok {
				mapped = append(mapped, map[string]any{
					"category_no": category["categoryNo"],
					"recommend":   defaultValue(category, "recommend", "F"),
					"new":         defaultValue(category, "new", "F"),
				})
			}
		}
		request["add_category_no"] = mapped
	}
	body := map[string]any{
		"shop_no": c.ShopNo,
		"request": request,
	}
	result, err := c.request("POST", "/admin/products", c.query(nil), body)
	if err != nil {
		return nil, err
	}
	return result["product"], nil
}

func (c *Client) updateProduct(args map[string]any) (any, error) {
	request := map[string]any{}
	for input, output := range updateProductFields {
		if value, ok := args[input]; ok {
			request[output] = value
		}
	}
	if category, ok := args["categoryNo"]; ok && category != nil {
		request["add_category_no"] = []any{
			map[string]any{"category_no": category},
		}
	}
	path := fmt.Sprintf("/admin/products/%d", num(args, "productNo"))
	body := map[string]any{
		"shop_no": c.ShopNo,
		"request": request,
	}
	result, err := c.request("PUT", path, c.query(nil), body)
	if err != nil {
		return nil, err
	}
	return result["product"], nil
}
