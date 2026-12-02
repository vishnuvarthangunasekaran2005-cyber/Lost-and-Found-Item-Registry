import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  MessageSquare,
  Reply,
  Send,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { notificationService } from '../services/notificationService';
import { messagingService } from '../services/messagingService';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { NotificationType } from '../types';
import { formatRelativeTime } from '../utils/format';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { Skeleton } from '../components/ui/Skeleton';

const TYPE_META: Record<NotificationType, { icon: React.ElementType; style: string }> = {
  POTENTIAL_MATCH: { icon: Sparkles, style: 'bg-[#EEF3FF] text-[#315EF5] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]' },
  NEW_MESSAGE: { icon: MessageSquare, style: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400' },
  CLAIM_SUBMITTED: { icon: ShieldCheck, style: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400' },
  CLAIM_APPROVED: { icon: CheckCircle2, style: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400' },
  CLAIM_REJECTED: { icon: XCircle, style: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400' },
  RECOVERY_CONFIRMED: { icon: CheckCircle2, style: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' },
  SYSTEM: { icon: Bell, style: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
};

export const NotificationsPage: React.FC = () => {
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', page],
    queryFn: () => notificationService.list(page, 15),
  });

  const markReadMutation = useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: notificationService.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
    },
  });

  const quickReplyMutation = useMutation({
    mutationFn: async ({
      notificationId,
      conversationId,
      content,
    }: {
      notificationId: string;
      conversationId: string;
      content: string;
    }) => {
      await messagingService.sendMessage(conversationId, { content });
      await notificationService.markAsRead(notificationId);
    },
    onSuccess: () => {
      showToast('Reply sent', 'success');
      setReplyingId(null);
      setReplyText('');
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (err) => showToast('Reply failed', 'error', getApiErrorMessage(err)),
  });

  const items = (data?.content || []).filter((n) => (filter === 'unread' ? !n.read : true));

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#172033] dark:text-white">Notifications</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Real-time alerts for matches, ownership claims, messages, and recoveries.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-xl">
              {(['all', 'unread'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    filter === tab
                      ? 'bg-[#315EF5] text-white dark:bg-[#38BDF8] dark:text-[#0B0E14]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              loading={markAllMutation.isPending}
              onClick={() => markAllMutation.mutate()}
            >
              <CheckCheck className="h-4 w-4" />
              Mark all read
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full rounded-[14px]" />
            <Skeleton className="h-20 w-full rounded-[14px]" />
          </div>
        ) : items.length > 0 ? (
          <Card className="divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
            {items.map((n) => {
              const isMessageNotif = n.type === 'NEW_MESSAGE' && n.referenceId;
              const isReplying = replyingId === n.id;
              const meta = TYPE_META[n.type] || TYPE_META.SYSTEM;
              const Icon = meta.icon;

              return (
                <div
                  key={n.id}
                  className={`p-4 sm:p-5 space-y-3 transition-colors ${
                    !n.read ? 'bg-[#EEF3FF]/40 dark:bg-[#38BDF8]/5' : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${meta.style}`}>
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {!n.read && <span className="h-2 w-2 rounded-full bg-[#315EF5] dark:bg-[#38BDF8]" />}
                        <span className="text-sm font-semibold text-[#172033] dark:text-slate-100">
                          {n.title}
                        </span>
                        {!n.read && <Badge variant="primary">New</Badge>}
                        <span className="text-xs text-slate-400 dark:text-slate-500 ml-auto">
                          {formatRelativeTime(n.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {n.message}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1.5">
                        {isMessageNotif && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setReplyingId(isReplying ? null : n.id);
                                setReplyText('');
                              }}
                            >
                              <Reply className="h-3.5 w-3.5" />
                              {isReplying ? 'Cancel Reply' : 'Quick Reply'}
                            </Button>
                            <Link to={`/messages?conversationId=${n.referenceId}`}>
                              <Button variant="ghost" size="sm">
                                <MessageSquare className="h-3.5 w-3.5" />
                                Open Inbox
                              </Button>
                            </Link>
                          </>
                        )}
                        {!n.read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => markReadMutation.mutate(n.id)}
                          >
                            <Check className="h-3.5 w-3.5 text-[#315EF5] dark:text-[#38BDF8]" />
                            Mark read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {isMessageNotif && isReplying && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!replyText.trim() || !n.referenceId) return;
                        quickReplyMutation.mutate({
                          notificationId: n.id,
                          conversationId: n.referenceId,
                          content: replyText.trim(),
                        });
                      }}
                      className="flex items-center gap-2 pl-13 sm:pl-14"
                    >
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type your reply right here..."
                        autoFocus
                        className="flex-1 h-9 px-3.5 text-sm bg-white dark:bg-[#0D111A] border border-slate-200 dark:border-slate-700 rounded-xl text-[#172033] dark:text-slate-100 focus:outline-none focus:border-[#315EF5] dark:focus:border-[#38BDF8]"
                      />
                      <Button type="submit" size="sm" loading={quickReplyMutation.isPending}>
                        <Send className="h-3.5 w-3.5" />
                        Send Reply
                      </Button>
                    </form>
                  )}
                </div>
              );
            })}
            {data && (
              <div className="px-5 pb-4">
                <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
              </div>
            )}
          </Card>
        ) : (
          <EmptyState
            icon={Bell}
            title={filter === 'unread' ? 'No unread notifications' : "You're all caught up"}
            description="Notifications about potential matches, claims, and messages will appear here."
          />
        )}
      </div>
    </AppLayout>
  );
};
