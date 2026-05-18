import client from "./client";

export const paymentsApi = {
  initialize: async (payload) => {
    const { data } = await client.post("/payments/initialize", payload);
    return data;
  },
};
