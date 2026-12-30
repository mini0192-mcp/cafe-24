# Cafe24 Admin API MCP Server (Go)

Go 기반 MCP 서버로 Cafe24 상품, 카테고리, 이미지와 디자인 리소스를 관리합니다.

## Requirements

- Go 1.27 or newer
- Cafe24 Developers 애플리케이션
- Cafe24 관리자 권한과 필요한 API scope

## Configuration

`.env.example`을 `.env`로 복사한 뒤 값을 입력합니다.

```env
CAFE24_MALL_ID=your-mall-id
CAFE24_SHOP_NO=1
CAFE24_CLIENT_ID=your-client-id
CAFE24_CLIENT_SECRET=your-client-secret
CAFE24_REDIRECT_URI=https://your-domain.example/oauth/callback
CAFE24_ACCESS_TOKEN=your-access-token
CAFE24_SCOPE=mall.read_category,mall.read_product,mall.write_product,mall.read_design
```

OAuth access token은 다음 명령으로 발급합니다.

```bash
go run ./cmd/cafe24-setting
```

## Build and run

```bash
gofmt -w internal cmd
go vet ./...
go tool mage lint
go tool mage build
./cafe24-mcp
```

Windows에서는 `cafe24-mcp.exe`를 실행합니다. MCP 클라이언트 설정 예시:

Mage는 Go 1.24 이상의 `go tool` 기능으로 등록됩니다. 최초 1회만 실행합니다.

```bash
go get -tool github.com/magefile/mage
```

사용 가능한 작업은 다음과 같습니다.

```bash
go tool mage -l
go tool mage fmt
go tool mage lint
go tool mage test
go tool mage run
go tool mage setting
go tool mage clean
```

```json
{
  "mcpServers": {
    "cafe24": {
      "command": "/absolute/path/to/project/cafe24-mcp",
      "args": [],
      "cwd": "/absolute/path/to/project"
    }
  }
}
```

## Supported tools

상품 조회·생성·수정, 상품 이미지 교체, 카테고리 조회·상품 연결 해제, 디자인 테마·페이지 조회를 지원합니다. MCP는 stdio JSON-RPC transport를 사용하며 외부 Go 패키지가 필요하지 않습니다.

이미지는 `dataUri`, `filename`, `url` source를 지원합니다. 로컬 이미지는 `thumbnail-staging` 아래에 두고 PNG/JPEG, 최대 10MB 조건을 사용합니다.

## Project structure

```text
cmd/cafe24-mcp/       MCP stdio server
cmd/cafe24-setting/   OAuth setup helper
internal/cafe24/      Cafe24 API client and tool handlers
```

## Security

- `.env`와 access token을 커밋하지 마세요.
- 필요한 최소 scope만 사용하세요.
- `.env` 변경 후 실행 중인 MCP 프로세스를 재시작하세요.

## License

ISC
