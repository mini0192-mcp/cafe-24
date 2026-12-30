package cafe24

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
)

func (c *Client) request(method, path string, query url.Values, body any) (map[string]any, error) {
	target := fmt.Sprintf("https://%s.cafe24api.com/api/v2%s", c.MallID, path)
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	var reader io.Reader
	if body != nil {
		encoded, err := json.Marshal(body)
		if err != nil {
			return nil, err
		}
		reader = bytes.NewReader(encoded)
	}

	req, err := http.NewRequest(method, target, reader)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+c.Token)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Cafe24-Api-Version", apiVersion)
	resp, err := c.HTTP.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	raw, _ := io.ReadAll(resp.Body)
	if resp.StatusCode == http.StatusUnauthorized {
		return nil, errors.New("Cafe24 인증 실패(401): CAFE24_ACCESS_TOKEN을 갱신한 뒤 다시 실행하세요")
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("Cafe24 API %s: %s", resp.Status, strings.TrimSpace(string(raw)))
	}
	result := map[string]any{}
	if len(raw) > 0 {
		if err := json.Unmarshal(raw, &result); err != nil {
			return nil, err
		}
	}

	return result, nil
}

// CheckConnection verifies the client credentials with a lightweight API request.
func (c *Client) CheckConnection() error {
	query := c.query(map[string]string{
		"limit":              "1",
		"offset":             "0",
		"parent_category_no": "1",
	})
	_, err := c.request("GET", "/admin/categories", query, nil)
	return err
}

// CheckProduct fetches one product to verify product API access.
func (c *Client) CheckProduct() (map[string]any, error) {
	query := c.query(map[string]string{
		"limit":  "1",
		"offset": "0",
	})
	result, err := c.request("GET", "/admin/products", query, nil)
	if err != nil {
		return nil, err
	}

	products, ok := result["products"].([]any)
	if !ok || len(products) == 0 {
		return nil, errors.New("no products found")
	}
	product, ok := products[0].(map[string]any)
	if !ok {
		return nil, errors.New("invalid product response")
	}
	return product, nil
}

func (c *Client) query(values map[string]string) url.Values {
	query := url.Values{"shop_no": {strconv.Itoa(c.ShopNo)}}
	for key, value := range values {
		if value != "" {
			query.Set(key, value)
		}
	}
	return query
}
