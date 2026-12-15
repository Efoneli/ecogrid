import axios from "axios";

export const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:4000/api",

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
});