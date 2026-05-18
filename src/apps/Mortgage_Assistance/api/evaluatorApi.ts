import { api } from './api';
import type { EvaluatorRecord } from '../context/AuthContext';

export type { EvaluatorRecord };

export const getEvaluators = () =>
  api.get<EvaluatorRecord[]>('/api/evaluator/');

export const getEvaluatorById = (userId: number) =>
  api.get<EvaluatorRecord>(`/api/evaluator/user/${userId}`);

export const getEvaluatorByEmail = async (email: string): Promise<EvaluatorRecord | null> => {
  const res = await getEvaluators();
  const list = Array.isArray(res.data) ? res.data : [];
  return list.find((e) => e.email?.trim().toLowerCase() === email.trim().toLowerCase()) ?? null;
};

/** Returns ALL evaluator records for a given email (one per assigned loan). */
export const getEvaluatorsByEmail = async (email: string): Promise<EvaluatorRecord[]> => {
  const res = await getEvaluators();
  const list = Array.isArray(res.data) ? res.data : [];
  const lower = email.trim().toLowerCase();
  return list.filter((e) => e.email?.trim().toLowerCase() === lower);
};

export const createEvaluator = (data: Omit<EvaluatorRecord, 'id'>) =>
  api.post<EvaluatorRecord>('/api/evaluator/', data);

export const updateEvaluator = (id: number, data: Partial<Omit<EvaluatorRecord, 'id'>>) =>
  api.put<EvaluatorRecord>(`/api/evaluator/${id}`, data);

export const deleteEvaluator = (id: number) =>
  api.delete(`/api/evaluator/${id}`);
