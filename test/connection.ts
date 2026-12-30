import axios from "axios";
import { cafe24, shopNo } from "../src/config/cafe24_config.js";

async function main(): Promise<void> {
  try {
    const response = await cafe24.get("/admin/products", {
      params: { shop_no: shopNo, limit: 1, offset: 0 },
    });

    console.log("Cafe24 연결 성공");
    console.log(`HTTP status: ${response.status}`);
    console.log(`Mall: ${response.config.baseURL?.replace("https://", "")}`);
    console.log(`Product count in response: ${response.data?.products?.length ?? 0}`);
  } catch (error: unknown) {
    const axiosError = axios.isAxiosError(error)
      ? error
      : error instanceof Error && axios.isAxiosError(error.cause)
        ? error.cause
        : undefined;

    if (axiosError) {
      console.error("Cafe24 연결 실패");
      console.error(`HTTP status: ${axiosError.response?.status ?? "no response"}`);
      console.error(`Request URL: ${axiosError.config?.baseURL ?? ""}${axiosError.config?.url ?? ""}`);
      console.error(`Response: ${JSON.stringify(axiosError.response?.data ?? axiosError.message)}`);
    } else {
      console.error("Cafe24 연결 테스트 중 오류가 발생했습니다.");
      console.error(error instanceof Error ? error.message : error);
    }

    process.exitCode = 1;
  }
}

await main();
