import api from "./client";

export const getDashboardValue = async () => {
  const res = await api.get("/dashboard/summary");
  return res.data;
};
