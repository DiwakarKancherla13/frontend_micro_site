import api from "./client";

export const saveSchedulerConfig = async (payload) => {
  const res = await api.post("/compliance-scheduler", payload);
  return res.data;
};

export const getSchedulerConfig = async()=>{
    const res= await api.get("/compliance-scheduler")
    return res.data
};