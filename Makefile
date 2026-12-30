.PHONY: all fmt fmt-check lint vet build test connection-test mcp-test run setting clean

BINARY := cafe24-mcp

all: fmt lint test build

lint:
	go get -tool github.com/magefile/mage

vet:
	go vet ./...

build:
	go build -o $(BINARY) ./cmd/cafe24-mcp

test:
	go test ./...
	@cmd /c echo.
	$(MAKE) connection-test
	@cmd /c echo.
	$(MAKE) mcp-test

connection-test:
	go run ./test/connection

mcp-test:
	go run ./test/mcp_connection

run:
	go run ./cmd/cafe24-mcp

setting:
	go run ./cmd/cafe24-setting

clean:
	go clean
	-$(RM) $(BINARY) $(BINARY).exe
