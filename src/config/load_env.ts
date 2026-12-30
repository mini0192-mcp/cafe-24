import dotenv from "dotenv";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const moduleDir = dirname(fileURLToPath(import.meta.url));
const candidates = [
  resolve(process.cwd(), ".env"),
  resolve(moduleDir, "../../.env"),
  resolve(moduleDir, "../../../.env"),
];
const envFile = candidates.find((file) => existsSync(file));

if (!envFile) {
  throw new Error(`.env file not found. Checked: ${candidates.join(", ")}`);
}

dotenv.config({ path: envFile });

export const envFilePath = envFile;

export function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value || value === "your-access-token" || value === "your_mall_id") {
    throw new Error(`${name} is missing or still has a placeholder value in ${envFilePath}.`);
  }
  return value;
}
