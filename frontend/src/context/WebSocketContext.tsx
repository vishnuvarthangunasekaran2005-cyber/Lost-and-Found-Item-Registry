import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { ChatMessage, NotificationItem } from '../types';

interface WebSocketContextValue {
  connected: boolean;
  subscribeToConversation: (
    conversationId: string,
    onMessage: (msg: ChatMessage) => void,
    onReadReceipt?: () => void
  ) => () => void;
  sendStompMessage: (conversationId: string, content: string, attachmentUrl?: string) => boolean;
}

const WebSocketContext = createContext<WebSocketContextValue | undefined>(undefined);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const clientRef = useRef<Client | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
      setConnected(false);
      return;
    }

    const apiBase = import.meta.env.VITE_API_BASE_URL || '';
    const wsUrl = apiBase ? `${apiBase.replace(/\/$/, '')}/ws` : '/ws';

    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 4000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        setConnected(true);
        client.subscribe('/user/queue/notifications', (frame: IMessage) => {
          try {
            const notification: NotificationItem = JSON.parse(frame.body);
            showToast(notification.title, 'info', notification.message);
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          } catch {
            // ignore malformed frame
          }
        });
        client.subscribe('/user/queue/messages', () => {
          queryClient.invalidateQueries({ queryKey: ['conversations'] });
        });
      },
      onDisconnect: () => setConnected(false),
      onStompError: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      clientRef.current = null;
      setConnected(false);
    };
  }, [isAuthenticated, token, queryClient, showToast]);

  const subscribeToConversation = (
    conversationId: string,
    onMessage: (msg: ChatMessage) => void,
    onReadReceipt?: () => void
  ) => {
    const client = clientRef.current;
    if (!client || !connected) {
      return () => {};
    }
    const subMsg = client.subscribe(`/topic/conversations/${conversationId}`, (frame) => {
      try {
        const msg: ChatMessage = JSON.parse(frame.body);
        onMessage(msg);
      } catch {
        // ignore
      }
    });
    const subRead = client.subscribe(`/topic/conversations/${conversationId}/read`, () => {
      onReadReceipt?.();
    });

    return () => {
      subMsg.unsubscribe();
      subRead.unsubscribe();
    };
  };

  const sendStompMessage = (conversationId: string, content: string, attachmentUrl?: string): boolean => {
    const client = clientRef.current;
    if (!client || !connected) return false;
    client.publish({
      destination: `/app/conversations/${conversationId}/send`,
      body: JSON.stringify({ content, attachmentUrl }),
    });
    return true;
  };

  return (
    <WebSocketContext.Provider value={{ connected, subscribeToConversation, sendStompMessage }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export function useWebSocket() {
  const ctx = useContext(WebSocketContext);
  if (!ctx) throw new Error('useWebSocket must be used within WebSocketProvider');
  return ctx;
}
