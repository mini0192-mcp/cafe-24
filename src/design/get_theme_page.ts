import config from "../config/env_config.js";
import {
  cafe24,
  type ThemePage,
  validatePagePath,
  validateSkinNo,
} from "./design_config.js";

export async function getThemePage(skinNo: number, pagePath: string): Promise<ThemePage> {
  validateSkinNo(skinNo);
  validatePagePath(pagePath);
  const response = await cafe24.get<{ page?: ThemePage; pages?: ThemePage[] }>(
    `/admin/themes/${skinNo}/pages`,
    { params: { shop_no: config.shopNo, path: pagePath } },
  );
  return response.data.page ?? response.data.pages?.[0] ?? {};
}

export default getThemePage;
