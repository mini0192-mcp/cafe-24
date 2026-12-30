package main

import (
	"bufio"
	"cafe24-mcp/internal/cafe24"
	"fmt"
	"log"
	"os"
	"strings"
)

func main() {
	if err := cafe24.LoadEnv(); err != nil {
		log.Fatal(err)
	}
	authorizationURL, err := cafe24.AuthURL()
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println("Open this URL in your browser:\n" + authorizationURL)
	fmt.Print("Enter the authorization code: ")
	code, _ := bufio.NewReader(os.Stdin).ReadString('\n')
	tokenResponse, err := cafe24.IssueToken(strings.TrimSpace(code))
	if err != nil {
		log.Fatal(err)
	}
	token, _ := tokenResponse["access_token"].(string)
	if err := cafe24.SaveToken(token); err != nil {
		log.Fatal(err)
	}
	fmt.Println("Saved access_token to .env.")
}
