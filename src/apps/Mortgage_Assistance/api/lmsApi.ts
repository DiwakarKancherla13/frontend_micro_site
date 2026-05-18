import { api } from "./api";
import axios from "axios";

export interface LMSIntake {
  hardship_reason?: string;
  desired_workflow?: string;
  review_start_date?: string;
  reasonable_date?: string;
}

export interface LMSAnswer {
  question_id: string;
  question: string;
  answer: string | boolean | number | null;
  confidence: number;
  explanation: string;
}

export interface LMSStipDocInfo {
  Doc_Id?: string;
  Doc_Type?: string;
  Page_Count?: string | number;
  Document_Received_Time?: string;
  Asset_Id?: string[];
}

export interface LMSStip {
  stip_id: string;
  question_id: string;
  category: string;
  document_required: string;
  reason: string;
  doc_info: LMSStipDocInfo | null;
}

export interface LMSDecisionSummary {
  total_questions: number;
  passed: number;
  failed: number;
  low_confidence: number;
}

export interface LMSDecision {
  facially_complete?: boolean | null;
  verdict?: string | null;
  verdict_reason?: string | null;
  overall_confidence?: number | null;
  stip_count?: number;
  stips?: LMSStip[];
  dm712_generated?: boolean;
  dm712_required?: boolean;
  summary?: LMSDecisionSummary | null;
  // legacy fields kept for backwards compat
  stip_list?: string[];
  stip_data?: unknown[];
}

export interface LMSResponse {
  loan_id: string;
  fc_sale_date?: string;
  investor_type?: string;
  investor_status?: boolean;
  intake?: LMSIntake;
  questions?: LMSAnswer[];
  decision?: LMSDecision;
}

export interface CreateLMSRequest {
  loan_id: string;
  case_id?: string;
  fc_sale_date?: string;
  investor_type?: string;
  investor_status?: boolean;
  intake?: LMSIntake;
  questions?: LMSAnswer[];
  decision?: LMSDecision;
}

export const getLmsList = () => api.get<LMSResponse[]>("/api/lms/");

export const getLms = (loan_id: string) =>
  api.get<LMSResponse>(`/api/lms/${loan_id}`);

export const createLms = async (data: CreateLMSRequest) => {
  try {
    return await api.post<LMSResponse>("/api/lms/", data);
  } catch (err) {
    if (axios.isAxiosError(err) && err.response) {
      const detail =
        err.response.data?.detail ?? JSON.stringify(err.response.data);
      throw new Error(`Backend error ${err.response.status}: ${detail}`);
    }
    throw err;
  }
};

export const updateLms = async (
  loan_id: string,
  data: Partial<LMSResponse>,
) => {
  try {
    console.log("updateLms payload:", JSON.stringify(data, null, 2));
    return await api.put<LMSResponse>(`/api/lms/${loan_id}`, data);
  } catch (err) {
    if (axios.isAxiosError(err) && err.response) {
      console.error(
        "422 full detail:",
        JSON.stringify(err.response.data, null, 2),
      );
      const detail = err.response.data?.detail;
      const message =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail
                .map(
                  (d: { loc: string[]; msg: string }) =>
                    `${d.loc.join(" → ")}: ${d.msg}`,
                )
                .join(" | ")
            : `Backend error ${err.response.status}: ${JSON.stringify(detail)}`;
      throw new Error(message);
    }
    throw err;
  }
};

export const patchLmsQuestion = (
  loan_id: string,
  data: { question_id: string; answer?: unknown; confidence?: number; explanation?: string },
) => api.patch<LMSResponse>(`/api/lms/${loan_id}/questions`, data);

export const patchLmsStip = (
  loan_id: string,
  data: { stip_id: string; category?: string; document_required?: string; reason?: string },
) => api.patch<LMSResponse>(`/api/lms/${loan_id}/stips`, data);

export const deleteLms = (loan_id: string) =>
  api.delete(`/api/lms/${loan_id}`);
