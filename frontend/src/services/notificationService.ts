import { api } from './api';
import { ApiResponse, NotificationItem, PagedResponse } from '../types';

export const notificationService = {
  async list(page = 0, size = 20): Promise<PagedResponse<NotificationItem>> {
    const { data } = await api.get<ApiResponse<PagedResponse<NotificationItem>>>('/api/notifications', {
      params: { page, size },
    });
    return data.data;
  },

  async getUnreadCount(): Promise<number> {
    const { data } = await api.get<ApiResponse<{ count: number }>>('/api/notifications/unread-count');
    return data.data.count;
  },

  async markAsRead(id: string): Promise<NotificationItem> {
    const { data } = await api.patch<ApiResponse<NotificationItem>>(`/api/notifications/${id}/read`);
    return data.data;
  },

  async markAllAsRead(): Promise<void> {
    await api.patch('/api/notifications/read-all');
  },
};
