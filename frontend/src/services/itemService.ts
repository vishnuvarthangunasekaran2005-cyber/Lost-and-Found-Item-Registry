import { api } from './api';
import { ApiResponse, Item, ItemCategory, ItemStatus, ItemType, PagedResponse } from '../types';

export interface ItemSearchParams {
  q?: string;
  type?: ItemType | '';
  category?: ItemCategory | '';
  city?: string;
  status?: ItemStatus | '';
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  size?: number;
}

export const itemService = {
  async searchItems(params: ItemSearchParams): Promise<PagedResponse<Item>> {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    );
    const { data } = await api.get<ApiResponse<PagedResponse<Item>>>('/api/items', { params: cleaned });
    return data.data;
  },

  async getRecentPublic(): Promise<Item[]> {
    const { data } = await api.get<ApiResponse<Item[]>>('/api/public/recent-items');
    return data.data;
  },

  async getById(id: string): Promise<Item> {
    const { data } = await api.get<ApiResponse<Item>>(`/api/items/${id}`);
    return data.data;
  },

  async getMyItems(page = 0, size = 12): Promise<PagedResponse<Item>> {
    const { data } = await api.get<ApiResponse<PagedResponse<Item>>>('/api/items/my', {
      params: { page, size },
    });
    return data.data;
  },

  async create(payload: Partial<Item>): Promise<Item> {
    const { data } = await api.post<ApiResponse<Item>>('/api/items', payload);
    return data.data;
  },

  async update(id: string, payload: Partial<Item>): Promise<Item> {
    const { data } = await api.put<ApiResponse<Item>>(`/api/items/${id}`, payload);
    return data.data;
  },

  async close(id: string): Promise<Item> {
    const { data } = await api.patch<ApiResponse<Item>>(`/api/items/${id}/close`);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/api/items/${id}`);
  },
};
