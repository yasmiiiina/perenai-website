import client from "./client";

const apiBase = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

export const authApi = {
  googleLoginUrl: () => `${apiBase}/auth/google/login`,
  googleLogin: async (token) => {
    const { data } = await client.post("/auth/google", { token });
    return data;
  },
  register: async (payload) => {
    const { data } = await client.post("/auth/register", payload);
    return data;
  },
  login: async (payload) => {
    const { data } = await client.post("/auth/login", payload);
    return data;
  },
  me: async () => {
    const { data } = await client.get("/users/me");
    return data;
  },
};
