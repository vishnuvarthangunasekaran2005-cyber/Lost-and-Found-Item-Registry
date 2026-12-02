import { api } from './api';
import { AdminOverview, ApiResponse, AuditLog, Item, PagedResponse, User } from '../types';

export const adminService = {
  async getOverview(): Promise<AdminOverview> {
    const { data } = await api.get<ApiResponse<AdminOverview>>('/api/admin/overview');
    return data.data;
  },

  async listUsers(search = '', page = 0, size = 20): Promise<PagedResponse<User>> {
    const { data } = await api.get<ApiResponse<PagedResponse<User>>>('/api/admin/users', {
      params: { search, page, size },
    });
    return data.data;
  },

  async setUserSuspension(userId: string, suspended: boolean, reason?: string): Promise<User> {
    const { data } = await api.patch<ApiResponse<User>>(`/api/admin/users/${userId}/suspension`, {
      suspended,
      reason,
    });
    return data.data;
  },

  async listItems(flaggedOnly = false, page = 0, size = 20): Promise<PagedResponse<Item>> {
    const { data } = await api.get<ApiResponse<PagedResponse<Item>>>('/api/admin/items', {
      params: { flaggedOnly, page, size },
    });
    return data.data;
  },

  async flagItem(itemId: string, flagged: boolean, reason?: string): Promise<Item> {
    const { data } = await api.patch<ApiResponse<Item>>(`/api/admin/items/${itemId}/flag`, {
      flagged,
      reason,
    });
    return data.data;
  },

  async listAuditLogs(page = 0, size = 25): Promise<PagedResponse<AuditLog>> {
    const { data } = await api.get<ApiResponse<PagedResponse<AuditLog>>>('/api/admin/audit-logs', {
      params: { page, size },
    });
    return data.data;
  },
};
