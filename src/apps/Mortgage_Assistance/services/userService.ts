import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";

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

export const userService = {
  getAll: async (): Promise<User[]> => {
    const response = await axios.get(`${API_BASE}/api/users/`);
    return response.data;
  },

  getById: async (userId: number): Promise<User> => {
    const response = await axios.get(`${API_BASE}/api/users/${userId}`);
    return response.data;
  },

  create: async (data: UserCreate): Promise<User> => {
    const response = await axios.post(`${API_BASE}/api/users/`, data);
    return response.data;
  },

  update: async (userId: number, data: UserUpdate): Promise<User> => {
    const response = await axios.put(`${API_BASE}/api/users/${userId}`, data);
    return response.data;
  },

  delete: async (userId: number): Promise<void> => {
    await axios.delete(`${API_BASE}/api/users/${userId}`);
  },
};
