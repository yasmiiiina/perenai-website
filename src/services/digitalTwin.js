import client from "./client";

export const digitalTwinApi = {
  process: async () => {
    const { data } = await client.post("/api/digital-twin/process");
    return data;
  },
  getLatest: async () => {
    const { data } = await client.get("/api/digital-twin/latest");
    return data;
  },
};
