import { requiredEnv } from "./load_env.js";

const config = {
  mallId: requiredEnv("CAFE24_MALL_ID"),
  accessToken: requiredEnv("CAFE24_ACCESS_TOKEN"),
  shopNo: Number(process.env.CAFE24_SHOP_NO ?? 1),
};

export default config;
