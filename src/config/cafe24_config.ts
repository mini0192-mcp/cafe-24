import axios from "axios";
import config from "./env_config.js";

export const cafe24 = axios.create({
  baseURL: `https://${config.mallId}.cafe24api.com/api/v2`,
  headers: {
    Authorization: `Bearer ${config.accessToken}`,
    "Content-Type": "application/json",
    "X-Cafe24-Api-Version": "2026-12-01",
  },
});

cafe24.interceptors.response.use(undefined, (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    throw new Error(
      "Cafe24 인증 실패(401): CAFE24_ACCESS_TOKEN이 만료되었거나 폐기되었습니다. OAuth 인증을 다시 실행해 .env의 토큰을 갱신하세요.",
      { cause: error },
    );
  }
  throw error;
});

export const shopNo = config.shopNo;
