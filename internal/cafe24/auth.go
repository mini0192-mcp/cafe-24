package cafe24

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strings"
)

const defaultScope = "mall.read_category,mall.read_product,mall.write_product,mall.read_design"

func AuthURL() (string, error) {
	mall, err := required("CAFE24_MALL_ID")
	if err != nil {
		return "", err
	}
	clientID, err := required("CAFE24_CLIENT_ID")
	if err != nil {
		return "", err
	}
	if _, err = required("CAFE24_CLIENT_SECRET"); err != nil {
		return "", err
	}
	redirect, err := required("CAFE24_REDIRECT_URI")
	if err != nil {
		return "", err
	}
	scope := os.Getenv("CAFE24_SCOPE")
	if scope == "" {
		scope = defaultScope
	}
	stateBytes := make([]byte, 16)
	if _, err = rand.Read(stateBytes); err != nil {
		return "", err
	}
	query := url.Values{
		"response_type": {"code"},
		"client_id":     {clientID},
		"state":         {hex.EncodeToString(stateBytes)},
		"redirect_uri":  {redirect},
		"scope":         {scope},
	}
	return "https://" + mall + ".cafe24api.com/api/v2/oauth/authorize?" + query.Encode(), nil
}

func IssueToken(code string) (map[string]any, error) {
	mall, err := required("CAFE24_MALL_ID")
	if err != nil {
		return nil, err
	}
	clientID, err := required("CAFE24_CLIENT_ID")
	if err != nil {
		return nil, err
	}
	secret, err := required("CAFE24_CLIENT_SECRET")
	if err != nil {
		return nil, err
	}
	redirect, err := required("CAFE24_REDIRECT_URI")
	if err != nil {
		return nil, err
	}
	form := url.Values{
		"grant_type":   {"authorization_code"},
		"code":         {code},
		"redirect_uri": {redirect},
	}
	tokenURL := "https://" + mall + ".cafe24api.com/api/v2/oauth/token"
	request, err := http.NewRequest("POST", tokenURL, strings.NewReader(form.Encode()))
	if err != nil {
		return nil, err
	}
	request.SetBasicAuth(clientID, secret)
	request.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		return nil, err
	}
	defer response.Body.Close()
	var result map[string]any
	if err = json.NewDecoder(response.Body).Decode(&result); err != nil {
		return nil, err
	}
	if response.StatusCode >= 300 {
		return nil, fmt.Errorf("OAuth error: %v", result)
	}
	return result, nil
}

func SaveToken(token string) error {
	data, err := os.ReadFile(".env")
	if err != nil {
		return err
	}
	pattern := regexp.MustCompile(`(?m)^CAFE24_ACCESS_TOKEN=.*$`)
	line := "CAFE24_ACCESS_TOKEN=" + token
	contents := string(data)
	if pattern.MatchString(contents) {
		contents = pattern.ReplaceAllString(contents, line)
	} else {
		contents += "\n" + line + "\n"
	}
	return os.WriteFile(".env", []byte(contents), 0600)
}
