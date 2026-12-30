package cafe24

import (
	"bytes"
	"encoding/base64"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strings"
)

const (
	maxImageBytes   = 10 * 1024 * 1024
	dataURIPattern  = `^data:(image/(?:png|jpeg));base64,([A-Za-z0-9+/]+={0,2})$`
	filenamePattern = `^[A-Za-z0-9][A-Za-z0-9._-]*\.(?i:png|jpe?g)$`
)

var (
	dataURIRegexp  = regexp.MustCompile(dataURIPattern)
	filenameRegexp = regexp.MustCompile(filenamePattern)
)

func imageBytes(source any) ([]byte, string, error) {
	value, ok := source.(map[string]any)
	if !ok {
		return nil, "", errors.New("source is required")
	}
	if data, ok := value["dataUri"].(string); ok {
		match := dataURIRegexp.FindStringSubmatch(data)
		if len(match) != 3 {
			return nil, "", errors.New("expected a base64 data URI with image/png or image/jpeg MIME type")
		}
		decoded, err := base64.StdEncoding.DecodeString(match[2])
		if err != nil {
			return nil, "", err
		}
		return validateImage(decoded, match[1])
	}
	if filename, ok := value["filename"].(string); ok {
		if filepath.Base(filename) != filename || !filenameRegexp.MatchString(filename) {
			return nil, "", errors.New("filename must be a PNG/JPEG basename")
		}
		data, err := os.ReadFile(filepath.Join("thumbnail-staging", filename))
		if err != nil {
			return nil, "", errors.New("image file was not found in thumbnail-staging")
		}
		return validateImage(data, "")
	}
	if remoteURL, ok := value["url"].(string); ok {
		response, err := http.Get(remoteURL)
		if err != nil {
			return nil, "", err
		}
		defer response.Body.Close()
		data, err := io.ReadAll(io.LimitReader(response.Body, maxImageBytes+1))
		if err != nil {
			return nil, "", err
		}
		return validateImage(data, "")
	}
	return nil, "", errors.New("invalid image source")
}

func validateImage(data []byte, declared string) ([]byte, string, error) {
	if len(data) == 0 || len(data) > maxImageBytes {
		return nil, "", errors.New("image is empty or exceeds 10 MB")
	}
	kind := ""
	if len(data) >= 8 && bytes.Equal(data[:8], []byte{137, 80, 78, 71, 13, 10, 26, 10}) {
		kind = "image/png"
	}
	if len(data) >= 3 && data[0] == 0xff && data[1] == 0xd8 && data[2] == 0xff {
		kind = "image/jpeg"
	}
	if kind == "" || (declared != "" && kind != declared) {
		return nil, "", errors.New("only PNG and JPEG image files are supported")
	}
	return data, kind, nil
}

func imageDataURI(source any) (string, error) {
	data, mime, err := imageBytes(source)
	if err != nil {
		return "", err
	}
	return "data:" + mime + ";base64," + base64.StdEncoding.EncodeToString(data), nil
}

func (c *Client) replaceImage(name string, args map[string]any) (any, error) {
	image, err := imageDataURI(args["source"])
	if err != nil {
		return nil, err
	}
	productNo := num(args, "productNo")
	if name == "replace_product_additional_image" {
		method := "POST"
		if defaultValue(args, "operation", "replace") == "replace" {
			method = "PUT"
		}
		path := fmt.Sprintf("/admin/products/%d/additionalimages", productNo)
		body := map[string]any{
			"shop_no": c.ShopNo,
			"request": map[string]any{
				"additional_image": image,
			},
		}
		return c.request(method, path, c.query(nil), body)
	}

	request := map[string]any{"image_upload_type": "B"}
	if name == "replace_product_images" {
		request["detail_image"] = image
		request["list_image"] = image
		request["tiny_image"] = image
		request["small_image"] = image
	} else {
		field := "list_image"
		if name == "replace_product_detail_image" {
			field = "detail_image"
		}
		if name == "replace_product_image" {
			field = str(args, "field")
		}
		request[field] = image
	}
	body := map[string]any{
		"shop_no": c.ShopNo,
		"request": request,
	}
	path := fmt.Sprintf("/admin/products/%d/images", productNo)
	return c.request("POST", path, c.query(nil), body)
}

func (c *Client) replaceDescription(args map[string]any) (any, error) {
	productNo := num(args, "productNo")
	product, err := c.productDetail(productNo)
	if err != nil {
		return nil, err
	}
	fields, ok := product.(map[string]any)
	if !ok {
		return nil, errors.New("invalid product response")
	}
	field := "description"
	if mobile, ok := args["mobile"].(bool); ok && mobile {
		field = "mobile_description"
	}
	current, ok := fields[field].(string)
	if !ok {
		return nil, fmt.Errorf("%s is not available for this product", field)
	}
	oldURL, newURL := str(args, "oldUrl"), str(args, "newUrl")
	if oldURL == "" || newURL == "" || !strings.Contains(current, oldURL) {
		return nil, errors.New("The old image URL was not found in the description")
	}
	body := map[string]any{
		"shop_no": c.ShopNo,
		"request": map[string]any{
			field: strings.ReplaceAll(current, oldURL, newURL),
		},
	}
	path := fmt.Sprintf("/admin/products/%d", productNo)
	result, err := c.request("PUT", path, c.query(nil), body)
	if err != nil {
		return nil, err
	}
	return result["product"], nil
}
