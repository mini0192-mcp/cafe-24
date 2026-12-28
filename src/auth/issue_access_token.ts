import axios from "axios";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import type { Cafe24AuthConfig } from "./auth_config.js";

interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_at?: string;
  expires_in?: number;
  token_type?: string;
}

export async function issueAccessToken(config: Cafe24AuthConfig): Promise<TokenResponse> {
  const readline = createInterface({ input, output });
  try {
    const code = (await readline.question("Enter the authorization code: ")).trim();
    if (!code) throw new Error("Authorization code is required.");

    const response = await axios.post<TokenResponse>(
      `https://${config.mallId}.cafe24api.com/api/v2/oauth/token`,
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: config.redirectUri,
      }),
      {
        auth: { username: config.clientId, password: config.clientSecret },
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      },
    );
    return response.data;
  } finally {
    readline.close();
  }
}
