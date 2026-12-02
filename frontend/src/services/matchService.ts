import { api } from './api';
import { ApiResponse, MatchRecord } from '../types';

export const matchService = {
  async getMyMatches(): Promise<MatchRecord[]> {
    const { data } = await api.get<ApiResponse<MatchRecord[]>>('/api/matches/my');
    return data.data;
  },

  async getItemMatches(itemId: string): Promise<MatchRecord[]> {
    const { data } = await api.get<ApiResponse<MatchRecord[]>>(`/api/matches/item/${itemId}`);
    return data.data;
  },

  async dismiss(matchId: string): Promise<void> {
    await api.patch(`/api/matches/${matchId}/dismiss`);
  },
};
