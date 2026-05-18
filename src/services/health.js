import client from "./client";

export const healthApi = {
  addRecord: async (payload) => {
    const { data } = await client.post("/health", payload);
    return data;
  },
  latest: async () => {
    const { data } = await client.get("/health");
    return data;
  },
  history: async (limit = 60) => {
    const { data } = await client.get(`/health/history?limit=${limit}`);
    return data;
  },
  summary: async () => {
    const { data } = await client.get("/dashboard/summary");
    return data;
  },
};
