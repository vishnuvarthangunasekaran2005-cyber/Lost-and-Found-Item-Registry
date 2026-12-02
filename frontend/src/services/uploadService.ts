import { api } from './api';
import { ApiResponse } from '../types';

export const uploadService = {
  async uploadImages(files: File[], folder = 'items'): Promise<string[]> {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    formData.append('folder', folder);

    const { data } = await api.post<ApiResponse<{ urls: string[] }>>('/api/uploads/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data.data.urls;
  },
};
