import axios from "axios";
import config from "./env_config.js";

export const cafe24 = axios.create({
  baseURL: `https://${config.mallId}.cafe24api.com/api/v2`,
  headers: {
    Authorization: `Bearer ${config.accessToken}`,
    "Content-Type": "application/json",
    "X-Cafe24-Api-Version": "2026-12-01",
  },
});

export const shopNo = config.shopNo;
