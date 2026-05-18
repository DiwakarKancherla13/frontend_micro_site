import { api } from './api';

export interface DocumentItem {
  Doc_Id?: string;
  Doc_Type?: string;
  Page_Count?: string | number;
  Document_Received_Time?: string;
  Asset_Id?: string[];
}

export interface BPMResponse {
  loan_id: string;
  case_id: string;
  workflow?: string;
  group_type?: string;
  doc_type?: string;
  workflow_open_date?: string;
  workflow_sla_date?: string;
  package_status?: number;
  assigned_user_id?: number;
  assigned_user_name?: string;
  status?: string;
  doc_source?: string;
  lms_case_creation_date?: string;
  lms_case_flag?: boolean;
  lms_case_review?: string;
  multi_data?: { documents: DocumentItem[] };
}

export const getBpmList = () =>
  api.get<BPMResponse[]>('/api/bpm/');

export const getBpmDetail = (loan_id: string) =>
  api.get<BPMResponse>(`/api/bpm/${loan_id}`);

export const createBpm = (data: Partial<BPMResponse>) =>
  api.post<BPMResponse>('/api/bpm/', data);

export const updateBpm = (loan_id: string, data: Partial<BPMResponse>) =>
  api.put<BPMResponse>(`/api/bpm/${loan_id}`, data);

export const deleteBpm = (loan_id: string) =>
  api.delete(`/api/bpm/${loan_id}`);
