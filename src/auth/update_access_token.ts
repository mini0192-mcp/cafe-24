import { readFile, writeFile } from "node:fs/promises";
import { envFilePath } from "../config/load_env.js";

const ACCESS_TOKEN_KEY = "CAFE24_ACCESS_TOKEN";

export async function updateAccessToken(accessToken: string): Promise<void> {
  if (!accessToken.trim()) throw new Error("access_token is empty.");

  let contents = await readFile(envFilePath, "utf8").catch(() => "");
  const pattern = new RegExp(`^${ACCESS_TOKEN_KEY}=.*$`, "m");
  const line = `${ACCESS_TOKEN_KEY}=${accessToken}`;

  if (pattern.test(contents)) {
    contents = contents.replace(pattern, line);
  } else {
    contents += `${contents.endsWith("\n") || contents.length === 0 ? "" : "\n"}${line}\n`;
  }

  await writeFile(envFilePath, contents);
}
