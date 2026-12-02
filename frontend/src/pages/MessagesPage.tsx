import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCheck, ImagePlus, MessageSquare, Search, Send, X } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { messagingService } from '../services/messagingService';
import { uploadService } from '../services/uploadService';
import { useAuth } from '../context/AuthContext';
import { useWebSocket } from '../context/WebSocketContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { ChatMessage } from '../types';
import { formatRelativeTime, resolveMediaUrl } from '../utils/format';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';

export const MessagesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeConvId = searchParams.get('conversationId') || '';
  const [convSearch, setConvSearch] = useState('');
  const [messageText, setMessageText] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState<string | undefined>();
  const [liveMessages, setLiveMessages] = useState<ChatMessage[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const { user } = useAuth();
  const { connected, subscribeToConversation, sendStompMessage } = useWebSocket();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: messagingService.getConversations,
  });

  const getOtherName = (participantNames: Record<string, string>) => {
    const entry = Object.entries(participantNames).find(([id]) => id !== user?.id);
    return entry?.[1] || 'Conversation';
  };

  const filteredConversations = conversations.filter((c) => {
    if (!convSearch.trim()) return true;
    const q = convSearch.toLowerCase();
    return (
      getOtherName(c.participantNames).toLowerCase().includes(q) ||
      (c.itemTitle || '').toLowerCase().includes(q)
    );
  });

  const selectedConv = conversations.find((c) => c.id === activeConvId) || conversations[0];

  const { data: messagePage } = useQuery({
    queryKey: ['messages', selectedConv?.id],
    queryFn: () => messagingService.getMessages(selectedConv!.id),
    enabled: Boolean(selectedConv?.id),
  });

  useEffect(() => {
    if (messagePage?.content) {
      setLiveMessages(messagePage.content);
    }
  }, [messagePage]);

  useEffect(() => {
    if (!selectedConv?.id) return;
    messagingService.markRead(selectedConv.id).then(() => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    });

    const unsub = subscribeToConversation(
      selectedConv.id,
      (incoming) => {
        setLiveMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
        );
        messagingService.markRead(selectedConv.id);
      },
      () => {
        queryClient.invalidateQueries({ queryKey: ['messages', selectedConv.id] });
      }
    );
    return unsub;
  }, [selectedConv?.id, connected, subscribeToConversation, queryClient]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [liveMessages.length]);

  const sendRestMutation = useMutation({
    mutationFn: (payload: { content: string; attachmentUrl?: string }) =>
      messagingService.sendMessage(selectedConv!.id, payload),
    onSuccess: (msg) => {
      setLiveMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (err) => showToast('Failed to send message', 'error', getApiErrorMessage(err)),
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConv || (!messageText.trim() && !attachmentUrl)) return;
    const content = messageText.trim() || 'Sent an image attachment';

    const sentViaWs = sendStompMessage(selectedConv.id, content, attachmentUrl);
    if (!sentViaWs) {
      sendRestMutation.mutate({ content, attachmentUrl });
    }
    setMessageText('');
    setAttachmentUrl(undefined);
  };

  const handleAttachment = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      const urls = await uploadService.uploadImages([files[0]], 'chat');
      setAttachmentUrl(urls[0]);
    } catch (err) {
      showToast('Attachment failed', 'error', getApiErrorMessage(err));
    }
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-[#172033] dark:text-white">Messages Inbox</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Coordinate ownership verification and safe item handover in real time.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
            <span className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {connected ? 'Live Connected' : 'HTTP Sync Active'}
          </span>
        </div>

        {conversations.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No conversations yet"
            description="Start a conversation from any item listing or smart match."
          />
        ) : (
          <Card className="grid grid-cols-1 md:grid-cols-12 h-[660px] overflow-hidden">
            {/* Sidebar */}
            <div className="md:col-span-4 border-r border-slate-200/80 dark:border-slate-800 flex flex-col min-h-0">
              <div className="p-3 border-b border-slate-100 dark:border-slate-800">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={convSearch}
                    onChange={(e) => setConvSearch(e.target.value)}
                    placeholder="Search chats..."
                    className="w-full h-9 pl-8 pr-3 text-xs bg-slate-50 dark:bg-[#0D111A] border border-slate-200 dark:border-slate-700/80 rounded-xl text-[#172033] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#315EF5] dark:focus:border-[#38BDF8]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredConversations.map((conv) => {
                  const isActive = conv.id === selectedConv?.id;
                  const otherName = getOtherName(conv.participantNames);
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => setSearchParams({ conversationId: conv.id })}
                      className={`w-full p-3.5 text-left transition-colors flex items-start gap-3 ${
                        isActive
                          ? 'bg-[#EEF3FF]/80 dark:bg-[#38BDF8]/10 border-l-2 border-[#315EF5] dark:border-[#38BDF8]'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="h-9 w-9 rounded-full bg-[#315EF5]/10 dark:bg-[#38BDF8]/15 text-[#315EF5] dark:text-[#38BDF8] font-semibold text-xs flex items-center justify-center shrink-0">
                        {getInitials(otherName)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#172033] dark:text-slate-100 truncate">
                            {otherName}
                          </span>
                          {conv.unreadCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-[#315EF5] dark:bg-[#38BDF8] text-white dark:text-[#0B0E14] text-[10px] font-semibold">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                        {conv.itemTitle && (
                          <p className="text-[11px] font-medium text-[#315EF5] dark:text-[#38BDF8] truncate mt-0.5">
                            Re: {conv.itemTitle}
                          </p>
                        )}
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {conv.lastMessagePreview || 'No messages yet'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chat Pane */}
            <div className="md:col-span-8 flex flex-col h-full min-h-0 bg-[#FAF9F6]/60 dark:bg-[#0B0E14]">
              {selectedConv && (
                <>
                  <div className="px-5 py-3.5 bg-white dark:bg-[#111622] border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-3 shrink-0">
                    <div className="h-9 w-9 rounded-full bg-[#172033] dark:bg-[#38BDF8] text-white dark:text-[#0B0E14] font-semibold text-xs flex items-center justify-center shrink-0">
                      {getInitials(getOtherName(selectedConv.participantNames))}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#172033] dark:text-slate-100 truncate">
                        {getOtherName(selectedConv.participantNames)}
                      </p>
                      {selectedConv.itemTitle && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          Regarding: {selectedConv.itemTitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-5 space-y-3.5 min-h-0">
                    {liveMessages.map((msg) => {
                      const mine = msg.senderId === user?.id;
                      const readByOther = msg.readByUserIds?.some((id) => id !== msg.senderId);
                      return (
                        <div key={msg.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-1 px-1">
                            {mine ? 'You' : msg.senderName}
                          </span>
                          <div
                            className={`max-w-[76%] px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                              mine
                                ? 'bg-[#315EF5] dark:bg-[#38BDF8] text-white dark:text-[#0B0E14] rounded-br-md'
                                : 'bg-white dark:bg-[#111622] border border-slate-200/80 dark:border-slate-800 text-[#172033] dark:text-slate-100 rounded-bl-md'
                            }`}
                          >
                            {msg.attachmentUrl && (
                              <img
                                src={resolveMediaUrl(msg.attachmentUrl)}
                                alt="attachment"
                                className="max-h-48 rounded-xl mb-2 object-cover"
                              />
                            )}
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          </div>
                          <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                            <span>{formatRelativeTime(msg.createdAt)}</span>
                            {mine && (
                              <CheckCheck
                                className={`h-3.5 w-3.5 ${
                                  readByOther ? 'text-[#315EF5] dark:text-[#38BDF8]' : 'text-slate-400'
                                }`}
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                    <div ref={bottomRef} />
                  </div>

                  {attachmentUrl && (
                    <div className="px-4 py-2 bg-white dark:bg-[#111622] border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                      <img src={resolveMediaUrl(attachmentUrl)} alt="" className="h-12 w-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
                      <span className="text-xs text-slate-500 dark:text-slate-400 flex-1">Image attached</span>
                      <button
                        type="button"
                        onClick={() => setAttachmentUrl(undefined)}
                        className="p-1 text-slate-400 hover:text-red-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  <form
                    onSubmit={handleSend}
                    className="p-3.5 bg-white dark:bg-[#111622] border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-2 shrink-0"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleAttachment(e.target.files)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      title="Attach image"
                    >
                      <ImagePlus className="h-4 w-4" />
                    </Button>
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Write a reply..."
                      className="flex-1 h-10 px-4 text-sm bg-[#FAF9F6] dark:bg-[#0D111A] border border-slate-200 dark:border-slate-700/80 rounded-xl text-[#172033] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#315EF5] dark:focus:border-[#38BDF8]"
                    />
                    <Button type="submit" size="md">
                      <Send className="h-4 w-4" />
                      Reply
                    </Button>
                  </form>
                </>
              )}
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
};
