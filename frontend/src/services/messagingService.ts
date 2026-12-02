import { api } from './api';
import { ApiResponse, ChatMessage, Conversation, PagedResponse } from '../types';

export const messagingService = {
  async startOrGetConversation(payload: { recipientId: string; itemId?: string }): Promise<Conversation> {
    const { data } = await api.post<ApiResponse<Conversation>>('/api/messages/conversations', payload);
    return data.data;
  },

  async getConversations(): Promise<Conversation[]> {
    const { data } = await api.get<ApiResponse<Conversation[]>>('/api/messages/conversations');
    return data.data;
  },

  async getMessages(conversationId: string, page = 0, size = 50): Promise<PagedResponse<ChatMessage>> {
    const { data } = await api.get<ApiResponse<PagedResponse<ChatMessage>>>(
      `/api/messages/conversations/${conversationId}`,
      { params: { page, size } }
    );
    return data.data;
  },

  async sendMessage(
    conversationId: string,
    payload: { content: string; attachmentUrl?: string }
  ): Promise<ChatMessage> {
    const { data } = await api.post<ApiResponse<ChatMessage>>(
      `/api/messages/conversations/${conversationId}`,
      payload
    );
    return data.data;
  },

  async markRead(conversationId: string): Promise<void> {
    await api.patch(`/api/messages/conversations/${conversationId}/read`);
  },
};
