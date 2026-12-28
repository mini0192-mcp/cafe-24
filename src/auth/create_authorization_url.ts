import { randomUUID } from "node:crypto";
import type { Cafe24AuthConfig } from "./auth_config.js";

export function createAuthorizationUrl(config: Cafe24AuthConfig): string {
  const url = new URL(`https://${config.mallId}.cafe24api.com/api/v2/oauth/authorize`);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    state: randomUUID(),
    redirect_uri: config.redirectUri,
    scope: config.scope,
  }).toString();
  return url.toString();
}
