import dotenv from "dotenv";

dotenv.config();

export const DEFAULT_SCOPE = [
  "mall.read_category",
  "mall.read_product",
  "mall.write_product",
  "mall.read_design",
].join(",");
export const DEFAULT_REDIRECT_URI = "https://biplaza.cafe24.com/about:sanitized";

export interface Cafe24AuthConfig {
  mallId: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scope: string;
}

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required in .env.`);
  return value;
}

export function getCafe24AuthConfig(): Cafe24AuthConfig {
  return {
    mallId: requiredEnv("CAFE24_MALL_ID"),
    clientId: requiredEnv("CAFE24_CLIENT_ID"),
    clientSecret: requiredEnv("CAFE24_CLIENT_SECRET"),
    redirectUri: process.env.CAFE24_REDIRECT_URI?.trim() || DEFAULT_REDIRECT_URI,
    scope: process.env.CAFE24_SCOPE?.trim() || DEFAULT_SCOPE,
  };
}
