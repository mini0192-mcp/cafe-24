package cafe24

import (
	"fmt"
	"strconv"
)

func (c *Client) categories(parent int) (any, error) {
	query := c.query(map[string]string{
		"limit":              "100",
		"offset":             "0",
		"parent_category_no": strconv.Itoa(parent),
	})
	result, err := c.request("GET", "/admin/categories", query, nil)
	if err != nil {
		return nil, err
	}

	var tree []any
	categories, ok := result["categories"].([]any)
	if !ok {
		return tree, nil
	}

	for _, item := range categories {
		category, ok := item.(map[string]any)
		if !ok {
			continue
		}

		categoryNo, ok := category["category_no"].(float64)
		if !ok {
			continue
		}

		children, err := c.categories(int(categoryNo))
		if err != nil {
			return nil, err
		}

		tree = append(tree, map[string]any{
			"categoryNo":   category["category_no"],
			"categoryName": category["category_name"],
			"children":     children,
		})
	}

	return tree, nil
}

func (c *Client) productsByCategory(args map[string]any) (any, error) {
	query := c.query(map[string]string{
		"display_group": intstr(args, "displayGroup", "1"),
		"limit":         intstr(args, "limit", "20"),
		"offset":        intstr(args, "offset", "0"),
	})
	path := fmt.Sprintf("/admin/categories/%d/products", num(args, "categoryNo"))

	result, err := c.request("GET", path, query, nil)
	if err != nil {
		return nil, err
	}
	return result["products"], nil
}

func (c *Client) removeProductFromCategory(args map[string]any) (any, error) {
	query := c.query(map[string]string{"display_group": intstr(args, "displayGroup", "1")})
	path := fmt.Sprintf(
		"/admin/categories/%d/products/%d",
		num(args, "categoryNo"),
		num(args, "productNo"),
	)

	result, err := c.request("DELETE", path, query, nil)
	if err != nil {
		return nil, err
	}
	return result["product"], nil
}
