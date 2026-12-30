package main

import (
	"cafe24-mcp/internal/cafe24"
	"fmt"
	"log"
)

func main() {
	client, err := cafe24.NewClient()
	if err != nil {
		log.Fatal(err)
	}
	product, err := client.CheckProduct()
	if err != nil {
		log.Fatalf("product request failed: %v", err)
	}

	productNo, _ := product["product_no"].(float64)
	productName, _ := product["product_name"].(string)
	fmt.Printf(
		"Cafe24 connection OK (mall: %s, shop: %d, product: %.0f %q)\n",
		client.MallID,
		client.ShopNo,
		productNo,
		productName,
	)
}
