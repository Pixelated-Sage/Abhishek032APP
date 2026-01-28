// services/authService.ts
import api from './api';
import { API_ENDPOINTS } from '../config/api';
import { saveToken, removeToken } from '../utils/storage';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  username: string;
  bio?: string;
}

export const authService = {
  login: async (data: LoginData) => {
    const response = await api.post(API_ENDPOINTS.LOGIN, data);
    if (response.data.success && response.data.data.token) {
      await saveToken(response.data.data.token);
    }
    return response.data;
  },

  register: async (data: RegisterData) => {
    const response = await api.post(API_ENDPOINTS.REGISTER, data);
    if (response.data.success && response.data.data.token) {
      await saveToken(response.data.data.token);
    }
    return response.data;
  },

  logout: async () => {
    await removeToken();
  },

  getCurrentUser: async () => {
    const response = await api.get(API_ENDPOINTS.ME);
    return response.data;
  },
};