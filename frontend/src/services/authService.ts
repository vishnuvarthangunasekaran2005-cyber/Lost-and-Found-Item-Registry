import { api } from './api';
import { ApiResponse, AuthResponse, User } from '../types';

export const authService = {
  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
  }): Promise<AuthResponse> {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/api/auth/register', payload);
    return data.data;
  },

  async login(payload: { email: string; password: string }): Promise<AuthResponse> {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/api/auth/login', payload);
    return data.data;
  },

  async me(): Promise<User> {
    const { data } = await api.get<ApiResponse<User>>('/api/auth/me');
    return data.data;
  },
};
