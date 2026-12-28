import { cafe24 } from "../config/cafe24_config.js";

export { cafe24 };

export interface ThemePage {
  skin_no?: number;
  skin_code?: string;
  path?: string;
  source?: string;
  display_location?: string;
  [key: string]: unknown;
}

export function validateSkinNo(skinNo: number): void {
  if (!Number.isInteger(skinNo) || skinNo < 1) {
    throw new Error("Invalid skin number: skinNo must be a positive integer");
  }
}

export function validatePagePath(pagePath: string): void {
  if (!pagePath.trim() || pagePath.includes("\0")) {
    throw new Error("Invalid theme page path");
  }
  const segments = pagePath.replaceAll("\\", "/").split("/");
  if (segments.includes("..")) throw new Error("Theme page path cannot contain '..'");
}
