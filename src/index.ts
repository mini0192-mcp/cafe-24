import { getCafe24AuthConfig } from "./auth/auth_config.js";
import { createAuthorizationUrl } from "./auth/create_authorization_url.js";
import { issueAccessToken } from "./auth/issue_access_token.js";
import { updateAccessToken } from "./auth/update_access_token.js";

async function main(): Promise<void> {
  const config = getCafe24AuthConfig();
  const authorizationUrl = createAuthorizationUrl(config);
  console.log(`Open this URL in your browser:\n${authorizationUrl}`);

  const token = await issueAccessToken(config);
  await updateAccessToken(token.access_token);
  console.log("Saved access_token to .env.");
  console.log(JSON.stringify(token, null, 2));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
