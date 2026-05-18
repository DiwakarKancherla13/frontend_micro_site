import axios from 'axios';
import { api } from './api';

export interface MIRDocument {
  Doc_Id: string;
  Doc_Type: string;
  Page_Count: string;
  Document_Received_Time: string;
  Asset_Id: string[];
}

export interface MIRResponse {
  loan_id: string;
  documents: MIRDocument[];
}

export interface MIRDocumentUpdate {
  Doc_Type?: string;
  Page_Count?: string;
}

/** GET /api/mir/all — full list (admin) */
export const getMirAll = () =>
  api.get<MIRResponse[]>('/api/mir/all');

/** Alias kept for existing imports */
export const getMirList = getMirAll;

/** GET /api/mir/{loan_id} */
export const getMir = (loan_id: string) =>
  api.get<MIRResponse>(`/api/mir/${loan_id}`);

/**
 * POST /api/mir/upload  (multipart/form-data)
 * Uses plain axios (not the JSON-configured instance) so the boundary is set correctly.
 */
export const uploadMirDocuments = (loan_id: string, files: File[]) => {
  const formData = new FormData();
  formData.append('loan_id', loan_id);
  files.forEach((f) => formData.append('file', f));
  return axios.post<MIRResponse>(
    `${api.defaults.baseURL}/api/mir/upload`,
    formData,
    { timeout: 120_000 },
  );
};

/** PATCH /api/mir/{loan_id}/{doc_id} */
export const updateMirDocument = (loan_id: string, doc_id: string, data: MIRDocumentUpdate) =>
  api.patch<MIRResponse>(`/api/mir/${loan_id}/${doc_id}`, data);

/** DELETE /api/mir/{loan_id}/{doc_id} */
export const deleteMirDocument = (loan_id: string, doc_id: string) =>
  api.delete(`/api/mir/${loan_id}/${doc_id}`);

/** DELETE /api/mir/{loan_id} */
export const deleteMir = (loan_id: string) =>
  api.delete(`/api/mir/${loan_id}`);

/** Returns the URL to open/download a document in a new tab */
export const getMirDocumentViewUrl = (documentId: string): string =>
  `${api.defaults.baseURL}/api/mir/documents/${documentId}/view`;
