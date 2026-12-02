import { api } from './api';
import { ApiResponse, PublicStats, UserDashboard } from '../types';

export const dashboardService = {
  async getPublicStats(): Promise<PublicStats> {
    const { data } = await api.get<ApiResponse<PublicStats>>('/api/public/stats');
    return data.data;
  },

  async getUserDashboard(): Promise<UserDashboard> {
    const { data } = await api.get<ApiResponse<UserDashboard>>('/api/dashboard');
    return data.data;
  },
};
