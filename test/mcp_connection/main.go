package main

import (
	"bufio"
	"cafe24-mcp/internal/cafe24"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"os"
	"os/exec"
	"time"
)

const serverStartupTimeout = 30 * time.Second

func main() {
	if _, err := cafe24.NewClient(); err != nil {
		log.Fatal(err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), serverStartupTimeout)
	defer cancel()

	server := exec.CommandContext(ctx, "go", "run", "./cmd/cafe24-mcp")
	server.Stderr = os.Stderr
	input, err := server.StdinPipe()
	if err != nil {
		log.Fatal(err)
	}
	output, err := server.StdoutPipe()
	if err != nil {
		log.Fatal(err)
	}
	if err := server.Start(); err != nil {
		log.Fatalf("MCP server failed to start: %v", err)
	}
	defer func() {
		_ = server.Process.Kill()
		_ = server.Wait()
	}()

	requests := []string{
		`{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}`,
		`{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}`,
		`{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get_products","arguments":{"limit":1,"offset":0}}}`,
	}
	for _, request := range requests {
		if _, err := io.WriteString(input, request+"\n"); err != nil {
			log.Fatalf("failed to send MCP request: %v", err)
		}
	}

	reader := bufio.NewReader(output)
	for index := range requests {
		line, err := reader.ReadBytes('\n')
		if err != nil {
			log.Fatalf("failed to read MCP response %d: %v", index+1, err)
		}
		if err := validateResponse(line, index+1); err != nil {
			log.Fatal(err)
		}
		if index == 2 {
			if err := validateProductResponse(line); err != nil {
				log.Fatal(err)
			}
		}
	}

	fmt.Println("MCP server OK (initialize, tools/list, get_products)")
}

func validateResponse(data []byte, requestNumber int) error {
	var response map[string]any
	if err := json.Unmarshal(data, &response); err != nil {
		return fmt.Errorf("invalid MCP response %d: %w", requestNumber, err)
	}
	if response["jsonrpc"] != "2.0" {
		return fmt.Errorf("MCP response %d has an invalid jsonrpc version", requestNumber)
	}
	if _, ok := response["error"]; ok {
		return fmt.Errorf("MCP response %d contains an error: %v", requestNumber, response["error"])
	}
	if _, ok := response["result"]; !ok {
		return fmt.Errorf("MCP response %d has no result", requestNumber)
	}
	return nil
}

func validateProductResponse(data []byte) error {
	var response struct {
		Result struct {
			Content []struct {
				Text string `json:"text"`
			} `json:"content"`
		} `json:"result"`
	}
	if err := json.Unmarshal(data, &response); err != nil {
		return fmt.Errorf("invalid product response: %w", err)
	}
	if len(response.Result.Content) == 0 {
		return fmt.Errorf("product response has no content")
	}

	var products []any
	if err := json.Unmarshal([]byte(response.Result.Content[0].Text), &products); err != nil {
		return fmt.Errorf("invalid product payload: %w", err)
	}
	if len(products) == 0 {
		return fmt.Errorf("product response contains no products")
	}
	return nil
}
