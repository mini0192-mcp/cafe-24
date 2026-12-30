package cafe24

import (
	"fmt"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"
)

const (
	apiVersion    = "2026-12-01"
	envFile       = ".env"
	defaultShopNo = 1
	clientTimeout = 90 * time.Second
)

type Client struct {
	MallID string
	Token  string
	ShopNo int
	HTTP   *http.Client
}

func LoadEnv() error {
	b, err := os.ReadFile(envFile)
	if err != nil {
		return fmt.Errorf("%s file not found: %w", envFile, err)
	}
	for _, line := range strings.Split(string(b), "\n") {
		line = strings.TrimSpace(line)
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		parts := strings.SplitN(line, "=", 2)
		if len(parts) == 2 && os.Getenv(parts[0]) == "" {
			value := strings.Trim(strings.TrimSpace(parts[1]), "\"'")
			_ = os.Setenv(parts[0], value)
		}
	}
	return nil
}

func required(name string) (string, error) {
	v := strings.TrimSpace(os.Getenv(name))
	if v == "" || v == "your-access-token" || v == "your_mall_id" {
		return "", fmt.Errorf("%s is missing or still has a placeholder value", name)
	}
	return v, nil
}

func NewClient() (*Client, error) {
	if err := LoadEnv(); err != nil {
		return nil, err
	}
	mall, err := required("CAFE24_MALL_ID")
	if err != nil {
		return nil, err
	}
	token, err := required("CAFE24_ACCESS_TOKEN")
	if err != nil {
		return nil, err
	}
	shopNo, _ := strconv.Atoi(os.Getenv("CAFE24_SHOP_NO"))
	if shopNo == 0 {
		shopNo = defaultShopNo
	}

	return &Client{
		MallID: mall,
		Token:  token,
		ShopNo: shopNo,
		HTTP:   &http.Client{Timeout: clientTimeout},
	}, nil
}

func intstr(args map[string]any, key, fallback string) string {
	if value, ok := args[key].(float64); ok {
		return strconv.Itoa(int(value))
	}
	return fallback
}

func num(args map[string]any, key string) int {
	if value, ok := args[key].(float64); ok {
		return int(value)
	}
	return 0
}

func str(args map[string]any, key string) string {
	if value, ok := args[key].(string); ok {
		return value
	}
	return ""
}

func defaultValue(args map[string]any, key, fallback string) any {
	if value, ok := args[key]; ok {
		return value
	}
	return fallback
}
