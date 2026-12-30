import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

interface JsonRpcResponse {
  id?: number;
  result?: unknown;
  error?: { code?: number; message?: string; data?: unknown };
}

const server = spawn(process.execPath, ["dist/mcp/server.js"], {
  cwd: process.cwd(),
  stdio: ["pipe", "pipe", "pipe"],
});

const responses = new Map<number, (response: JsonRpcResponse) => void>();
let nextId = 1;

const output = createInterface({ input: server.stdout });
output.on("line", (line) => {
  try {
    const message = JSON.parse(line) as JsonRpcResponse;
    if (typeof message.id === "number") {
      responses.get(message.id)?.(message);
      responses.delete(message.id);
    }
  } catch {
    // Ignore non-JSON stdout from the child process.
  }
});

server.stderr.on("data", (chunk: Buffer) => {
  process.stderr.write(`[MCP stderr] ${chunk.toString()}`);
});

function request(method: string, params: unknown): Promise<JsonRpcResponse> {
  const id = nextId++;
  server.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      responses.delete(id);
      reject(new Error(`Timed out waiting for MCP response: ${method}`));
    }, 15_000);

    responses.set(id, (response) => {
      clearTimeout(timer);
      resolve(response);
    });
  });
}

async function main(): Promise<void> {
  try {
    const initialize = await request("initialize", {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "mcp-connection-test", version: "1.0.0" },
    });
    if (initialize.error) throw new Error(`initialize failed: ${JSON.stringify(initialize.error)}`);

    server.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`);

    const tools = await request("tools/list", {});
    if (tools.error) throw new Error(`tools/list failed: ${JSON.stringify(tools.error)}`);

    const toolNames = ((tools.result as { tools?: { name: string }[] }).tools ?? []).map(
      (tool) => tool.name,
    );
    console.log(`MCP 연결 성공, tools: ${toolNames.length}`);
    console.log(`get_products 등록 여부: ${toolNames.includes("get_products") ? "예" : "아니오"}`);

    const call = await request("tools/call", {
      name: "get_products",
      arguments: { limit: 1, offset: 0 },
    });
    if (call.error || (call.result as { isError?: boolean })?.isError) {
      console.error(`MCP 도구 호출 실패: ${JSON.stringify(call.error ?? call.result)}`);
      process.exitCode = 1;
      return;
    }

    console.log("MCP 도구 호출 성공: get_products");
    console.log(JSON.stringify(call.result));
  } finally {
    output.close();
    server.kill();
  }
}

main().catch((error: unknown) => {
  console.error("MCP 연결 테스트 실패");
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
