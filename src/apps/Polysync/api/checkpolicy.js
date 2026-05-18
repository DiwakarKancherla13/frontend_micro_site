import { data } from "react-router-dom";
import api from "./client";

export const getFocusArea=async ()=>{
    const res= await api.get("/compliance/focus-areas")
    const resData=res.data;
    const withChecked = resData.map(item => ({
        ...item,
        checked: true, 
    }));

    return withChecked;
}

export const getUploadedPloicy=async()=>{
    const res= await api.get("/policies")
    return res.data;
}

export const uploadPolicy = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("countries", "AU");
  formData.append("policy_name", file.name);

  const res = await api.post("/policies", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
};

export const analyzisePolicy = async(payload) =>{
    const res= await api.post("/policy-analysis", payload);
    return res.data;
}

export const callRemedationAgent = async(payload) =>{
    const res=await api.post("/policy-remediation",payload);
    return res.data;
}

export const applyFix = async(payload) =>{
    const res=await api.post("/policy/apply_fix",payload)
    return res.data;
}

export const getPolicyFile = async (policy_id) => {
  const res = await api.get(`/policy/get_file/${policy_id}`, {
    responseType: "blob",
  });

  return res.data;
};
