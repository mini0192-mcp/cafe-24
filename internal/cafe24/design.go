package cafe24

import "fmt"

func (c *Client) themes(args map[string]any) (any, error) {
	query := c.query(map[string]string{
		"limit":  intstr(args, "limit", "100"),
		"offset": intstr(args, "offset", "0"),
	})
	return c.request("GET", "/admin/themes", query, nil)
}

func (c *Client) themePage(args map[string]any) (any, error) {
	query := c.query(map[string]string{"path": str(args, "path")})
	path := fmt.Sprintf("/admin/themes/%d/pages", num(args, "skinNo"))
	result, err := c.request("GET", path, query, nil)
	if err != nil {
		return nil, err
	}
	if result["page"] != nil {
		return result["page"], nil
	}
	if pages, ok := result["pages"].([]any); ok && len(pages) > 0 {
		return pages[0], nil
	}

	return map[string]any{}, nil
}
