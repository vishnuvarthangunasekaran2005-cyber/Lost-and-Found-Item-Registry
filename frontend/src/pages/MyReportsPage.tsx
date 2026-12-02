import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Eye, FileText, PlusCircle, Trash2, XCircle } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { itemService } from '../services/itemService';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { CATEGORY_LABELS } from '../utils/constants';
import { formatDate } from '../utils/format';
import { ItemStatusBadge, ItemTypeBadge } from '../components/common/StatusBadge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { Skeleton } from '../components/ui/Skeleton';

export const MyReportsPage: React.FC = () => {
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['my-items', page],
    queryFn: () => itemService.getMyItems(page, 10),
  });

  const closeMutation = useMutation({
    mutationFn: itemService.close,
    onSuccess: () => {
      showToast('Report closed', 'info');
      queryClient.invalidateQueries({ queryKey: ['my-items'] });
    },
    onError: (err) => showToast('Error', 'error', getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: itemService.remove,
    onSuccess: () => {
      showToast('Report deleted', 'success');
      queryClient.invalidateQueries({ queryKey: ['my-items'] });
    },
    onError: (err) => showToast('Error', 'error', getApiErrorMessage(err)),
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#172033]">My Reports</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Manage your lost and found listings and track their lifecycle status.
            </p>
          </div>
          <Link to="/report">
            <Button>
              <PlusCircle className="h-4 w-4" />
              New Report
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full rounded-[14px]" />
            <Skeleton className="h-20 w-full rounded-[14px]" />
          </div>
        ) : data && data.content.length > 0 ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Item</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">City</th>
                    <th className="py-3.5 px-4">Incident Date</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {data.content.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-5">
                        <p className="font-semibold text-[#172033]">{item.title}</p>
                        <p className="text-xs text-slate-500">{CATEGORY_LABELS[item.category]}</p>
                      </td>
                      <td className="py-4 px-4">
                        <ItemTypeBadge type={item.type} />
                      </td>
                      <td className="py-4 px-4">
                        <ItemStatusBadge status={item.status} />
                      </td>
                      <td className="py-4 px-4 text-slate-600">{item.city}</td>
                      <td className="py-4 px-4 text-slate-600 tabular-nums">{formatDate(item.incidentDate)}</td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link to={`/items/${item.id}`}>
                            <Button variant="ghost" size="sm" title="View">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          {item.status !== 'RECOVERED' && item.status !== 'CLOSED' && (
                            <>
                              <Link to={`/items/${item.id}/edit`}>
                                <Button variant="ghost" size="sm" title="Edit">
                                  <Edit3 className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Button
                                variant="ghost"
                                size="sm"
                                title="Close report"
                                onClick={() => closeMutation.mutate(item.id)}
                              >
                                <XCircle className="h-4 w-4 text-amber-600" />
                              </Button>
                            </>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Delete report"
                            onClick={() => deleteMutation.mutate(item.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 pb-4">
              <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
            </div>
          </Card>
        ) : (
          <EmptyState
            icon={FileText}
            title="No reports yet"
            description="Create your first lost or found report to start matching."
            action={
              <Link to="/report">
                <Button>Create Report</Button>
              </Link>
            }
          />
        )}
      </div>
    </AppLayout>
  );
};
