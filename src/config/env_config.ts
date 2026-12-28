import dotenv from "dotenv";

dotenv.config();

const config = {
  mallId: process.env.CAFE24_MALL_ID!,
  accessToken: process.env.CAFE24_ACCESS_TOKEN!,
  shopNo: Number(process.env.CAFE24_SHOP_NO ?? 1),
};

export default config;
