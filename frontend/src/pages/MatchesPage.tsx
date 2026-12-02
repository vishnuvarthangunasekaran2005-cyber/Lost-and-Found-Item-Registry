import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Eye, MessageSquare, Sparkles, X } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { matchService } from '../services/matchService';
import { messagingService } from '../services/messagingService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { formatDate } from '../utils/format';
import { ItemStatusBadge, ItemTypeBadge } from '../components/common/StatusBadge';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';

export const MatchesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: matches, isLoading } = useQuery({
    queryKey: ['my-matches'],
    queryFn: matchService.getMyMatches,
  });

  const dismissMutation = useMutation({
    mutationFn: matchService.dismiss,
    onSuccess: () => {
      showToast('Match dismissed', 'info');
      queryClient.invalidateQueries({ queryKey: ['my-matches'] });
    },
    onError: (err) => showToast('Error', 'error', getApiErrorMessage(err)),
  });

  const startChatMutation = useMutation({
    mutationFn: ({ recipientId, itemId }: { recipientId: string; itemId: string }) =>
      messagingService.startOrGetConversation({ recipientId, itemId }),
    onSuccess: (conv) => navigate(`/messages?conversationId=${conv.id}`),
    onError: (err) => showToast('Error', 'error', getApiErrorMessage(err)),
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">Smart Matches</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Ranked by category, location proximity, date proximity, and description similarity.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-44 w-full rounded-[14px]" />
            <Skeleton className="h-44 w-full rounded-[14px]" />
          </div>
        ) : matches && matches.length > 0 ? (
          <div className="space-y-4">
            {matches.map((match) => {
              const isLostOwner = match.lostItem.reporterId === user?.id;
              const counterpartItem = isLostOwner ? match.foundItem : match.lostItem;

              return (
                <Card key={match.id} className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <Badge variant={match.scorePercentage >= 70 ? 'success' : 'primary'}>
                        {Math.round(match.scorePercentage)}% Match Confidence
                      </Badge>
                      <span className="text-xs text-slate-500">
                        Generated {formatDate(match.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          startChatMutation.mutate({
                            recipientId: counterpartItem.reporterId,
                            itemId: counterpartItem.id,
                          })
                        }
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Message {counterpartItem.reporterName.split(' ')[0]}
                      </Button>
                      <Link to={`/items/${counterpartItem.id}`}>
                        <Button size="sm">
                          <Eye className="h-3.5 w-3.5" />
                          Inspect &amp; Claim
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => dismissMutation.mutate(match.id)}
                        title="Dismiss match"
                      >
                        <X className="h-4 w-4 text-slate-400" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
                    {[match.lostItem, match.foundItem].map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/70 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <ItemTypeBadge type={item.type} />
                          <ItemStatusBadge status={item.status} />
                        </div>
                        <h3 className="text-sm font-semibold text-[#172033]">{item.title}</h3>
                        <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>
                        <p className="text-xs text-slate-500">
                          {item.location}, {item.city} &middot; {formatDate(item.incidentDate)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {match.reasons && match.reasons.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                      {match.reasons.map((reason) => (
                        <span
                          key={reason}
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700"
                        >
                          <CheckCircle2 className="h-3 w-3 text-[#315EF5]" />
                          {reason}
                        </span>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Sparkles}
            title="No smart matches yet"
            description="When a lost and found report align on category, location, date, and description, matches will appear here automatically."
          />
        )}
      </div>
    </AppLayout>
  );
};
