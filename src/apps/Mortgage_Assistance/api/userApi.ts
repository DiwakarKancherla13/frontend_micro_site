import { api } from "./api";

export interface User {
  user_id: number;
  name: string;
  email: string;
}

export interface UserCreate {
  name: string;
  email: string;
}

export interface UserUpdate {
  name?: string;
  email?: string;
}

/** GET /api/users/ — get all users */
export const getUsers = () => api.get<User[]>("/api/users/");

/** GET /api/users/{user_id} — get single user */
export const getUser = (userId: number) =>
  api.get<User>(`/api/users/${userId}`);

/** POST /api/users/ — create user */
export const createUser = (data: UserCreate) =>
  api.post<User>("/api/users/", data);

/** PUT /api/users/{user_id} — update user (syncs to evaluator) */
export const updateUser = (userId: number, data: UserUpdate) =>
  api.put<User>(`/api/users/${userId}`, data);

/** DELETE /api/users/{user_id} — delete user */
export const deleteUser = (userId: number) =>
  api.delete(`/api/users/${userId}`);
