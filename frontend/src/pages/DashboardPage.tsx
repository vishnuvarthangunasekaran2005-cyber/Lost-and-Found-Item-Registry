import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  Bell,
  CheckCircle2,
  CheckSquare,
  FileSearch,
  MessageSquare,
  PlusCircle,
  Reply,
  Send,
  Sparkles,
} from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { dashboardService } from '../services/dashboardService';
import { messagingService } from '../services/messagingService';
import { notificationService } from '../services/notificationService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { formatRelativeTime } from '../utils/format';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [replyingNotifId, setReplyingNotifId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardService.getUserDashboard,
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
      setReplyingNotifId(null);
      setReplyText('');
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
    },
    onError: (err) => showToast('Reply failed', 'error', getApiErrorMessage(err)),
  });

  const stats = [
    { label: 'Lost Reports', value: data?.lostReportsCount ?? 0, icon: FileSearch, color: 'text-red-600 bg-red-50' },
    { label: 'Found Reports', value: data?.foundReportsCount ?? 0, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Potential Matches', value: data?.potentialMatchesCount ?? 0, icon: Sparkles, color: 'text-[#315EF5] bg-[#EEF3FF]' },
    { label: 'Pending Claims', value: data?.pendingClaimsCount ?? 0, icon: CheckSquare, color: 'text-amber-600 bg-amber-50' },
    { label: 'Recovered Items', value: data?.recoveredItemsCount ?? 0, icon: CheckCircle2, color: 'text-emerald-700 bg-emerald-50' },
  ];

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#172033]">
              Welcome back, {user?.fullName.split(' ')[0]}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Track your active reports, smart matches, claims, and recovery status.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/report?type=LOST">
              <Button variant="secondary" size="sm">
                <PlusCircle className="h-4 w-4" />
                Report Lost
              </Button>
            </Link>
            <Link to="/report?type=FOUND">
              <Button variant="primary" size="sm">
                <PlusCircle className="h-4 w-4" />
                Report Found
              </Button>
            </Link>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.label} className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">{s.label}</span>
                  <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${s.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 text-2xl font-bold text-[#172033] tabular-nums">
                  {isLoading ? <Skeleton className="h-7 w-12" /> : s.value}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link to="/matches">
            <Card className="p-5 hover:border-[#315EF5]/50 transition-colors flex items-center gap-4">
              <div className="h-10 w-10 rounded-xl bg-[#EEF3FF] text-[#315EF5] flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#172033]">Review Smart Matches</p>
                <p className="text-xs text-slate-500">Compare scored lost &amp; found candidates</p>
              </div>
            </Card>
          </Link>
          <Link to="/claims">
            <Card className="p-5 hover:border-[#315EF5]/50 transition-colors flex items-center gap-4">
              <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <CheckSquare className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#172033]">Manage Claims &amp; Handover</p>
                <p className="text-xs text-slate-500">Verify evidence and confirm recovery</p>
              </div>
            </Card>
          </Link>
          <Link to="/messages">
            <Card className="p-5 hover:border-[#315EF5]/50 transition-colors flex items-center gap-4">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#172033]">Open Messaging Inbox</p>
                <p className="text-xs text-slate-500">Real-time chat with finders or owners</p>
              </div>
            </Card>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Notifications */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[#172033] flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#315EF5]" />
                Recent Notifications
              </h2>
              <Link to="/notifications" className="text-xs font-medium text-[#315EF5] hover:underline">
                View all
              </Link>
            </div>
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : data?.recentNotifications && data.recentNotifications.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {data.recentNotifications.slice(0, 5).map((n) => {
                  const isMsg = n.type === 'NEW_MESSAGE' && n.referenceId;
                  const isReplying = replyingNotifId === n.id;
                  return (
                    <div key={n.id} className="py-3 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-[#172033] dark:text-white">{n.title}</p>
                          <p className="text-xs text-slate-500 dark:text-zinc-300 mt-0.5 line-clamp-2">{n.message}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {isMsg && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setReplyingNotifId(isReplying ? null : n.id);
                                setReplyText('');
                              }}
                            >
                              <Reply className="h-3 w-3" />
                              Reply
                            </Button>
                          )}
                          <span className="text-[11px] text-slate-400 dark:text-zinc-400">
                            {formatRelativeTime(n.createdAt)}
                          </span>
                        </div>
                      </div>
                      {isMsg && isReplying && (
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
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write your reply..."
                            autoFocus
                            className="flex-1 h-8 px-3 text-xs bg-white dark:bg-black border border-slate-200 dark:border-zinc-700 rounded-lg text-[#172033] dark:text-white focus:outline-none focus:border-[#315EF5] dark:focus:border-sky-300"
                          />
                          <Button type="submit" size="sm" loading={quickReplyMutation.isPending}>
                            <Send className="h-3 w-3" />
                            Send
                          </Button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-6 text-center">No notifications yet.</p>
            )}
          </Card>

          {/* Recent Activity */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[#172033] flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#315EF5]" />
                Recent Activity
              </h2>
            </div>
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : data?.recentActivity && data.recentActivity.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {data.recentActivity.slice(0, 6).map((a) => (
                  <div key={a.id} className="py-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#315EF5]">
                        {a.action.replace(/_/g, ' ')}
                      </p>
                      <p className="text-sm text-[#172033] mt-0.5">{a.details}</p>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {formatRelativeTime(a.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-6 text-center">No recorded activity yet.</p>
            )}
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};
