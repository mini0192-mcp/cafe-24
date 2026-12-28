import config from "../config/env_config.js";
import { cafe24 } from "./design_config.js";

export async function getThemes(limit = 100, offset = 0): Promise<Record<string, unknown>> {
  const response = await cafe24.get<Record<string, unknown>>("/admin/themes", {
    params: { shop_no: config.shopNo, limit, offset },
  });
  return response.data;
}

export default getThemes;
