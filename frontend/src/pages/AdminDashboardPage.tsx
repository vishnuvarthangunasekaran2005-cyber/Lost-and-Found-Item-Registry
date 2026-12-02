import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Flag, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { adminService } from '../services/adminService';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/format';
import { ItemStatusBadge, ItemTypeBadge } from '../components/common/StatusBadge';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Pagination } from '../components/ui/Pagination';

export const AdminDashboardPage: React.FC = () => {
  const [tab, setTab] = useState<'users' | 'items' | 'audit'>('users');
  const [userSearch, setUserSearch] = useState('');
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [page, setPage] = useState(0);

  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: overview } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: adminService.getOverview,
  });

  const { data: usersPage } = useQuery({
    queryKey: ['admin-users', userSearch, page],
    queryFn: () => adminService.listUsers(userSearch, page, 15),
    enabled: tab === 'users',
  });

  const { data: itemsPage } = useQuery({
    queryKey: ['admin-items', flaggedOnly, page],
    queryFn: () => adminService.listItems(flaggedOnly, page, 15),
    enabled: tab === 'items',
  });

  const { data: auditPage } = useQuery({
    queryKey: ['admin-audit', page],
    queryFn: () => adminService.listAuditLogs(page, 20),
    enabled: tab === 'audit',
  });

  const suspendMutation = useMutation({
    mutationFn: ({ userId, suspended }: { userId: string; suspended: boolean }) =>
      adminService.setUserSuspension(userId, suspended, suspended ? 'Suspended by admin moderation' : undefined),
    onSuccess: () => {
      showToast('User status updated', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err) => showToast('Action failed', 'error', getApiErrorMessage(err)),
  });

  const flagMutation = useMutation({
    mutationFn: ({ itemId, flagged }: { itemId: string; flagged: boolean }) =>
      adminService.flagItem(itemId, flagged, flagged ? 'Flagged for moderation review' : undefined),
    onSuccess: () => {
      showToast('Item moderation updated', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-items'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err) => showToast('Action failed', 'error', getApiErrorMessage(err)),
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">Admin Moderation Console</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Platform-wide metrics, user management, report moderation, and system audit logs.
          </p>
        </div>

        {/* Overview KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Users', value: overview?.totalUsers ?? 0 },
            { label: 'Lost Reports', value: overview?.totalLostReports ?? 0 },
            { label: 'Found Reports', value: overview?.totalFoundReports ?? 0 },
            { label: 'Pending Claims', value: overview?.pendingClaims ?? 0 },
            { label: 'Recovered', value: overview?.recoveredItems ?? 0 },
            { label: 'Flagged', value: overview?.flaggedReports ?? 0 },
          ].map((kpi) => (
            <Card key={kpi.label} className="p-4">
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="text-2xl font-bold text-[#172033] mt-1 tabular-nums">{kpi.value}</p>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-white border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setTab('users');
                setPage(0);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'users' ? 'bg-[#172033] text-white' : 'text-slate-600'
              }`}
            >
              <Users className="h-3.5 w-3.5 inline mr-1.5" />
              Users
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('items');
                setPage(0);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'items' ? 'bg-[#172033] text-white' : 'text-slate-600'
              }`}
            >
              <Flag className="h-3.5 w-3.5 inline mr-1.5" />
              Reports Moderation
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('audit');
                setPage(0);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'audit' ? 'bg-[#172033] text-white' : 'text-slate-600'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 inline mr-1.5" />
              Audit Logs
            </button>
          </div>

          {tab === 'users' && (
            <div className="w-64">
              <Input
                placeholder="Search users by name or email..."
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setPage(0);
                }}
              />
            </div>
          )}

          {tab === 'items' && (
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172033] cursor-pointer">
              <input
                type="checkbox"
                checked={flaggedOnly}
                onChange={(e) => {
                  setFlaggedOnly(e.target.checked);
                  setPage(0);
                }}
                className="rounded border-slate-300"
              />
              Show flagged reports only
            </label>
          )}
        </div>

        {/* Users Table */}
        {tab === 'users' && usersPage && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-5">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usersPage.content.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#172033]">{u.fullName}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={u.role === 'ADMIN' ? 'primary' : 'default'}>{u.role}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{u.city || '—'}</td>
                      <td className="py-3.5 px-4">
                        <Badge variant={u.suspended ? 'danger' : 'success'}>
                          {u.suspended ? 'Suspended' : 'Active'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {u.role !== 'ADMIN' && (
                          <Button
                            variant={u.suspended ? 'outline' : 'danger'}
                            size="sm"
                            onClick={() =>
                              suspendMutation.mutate({ userId: u.id, suspended: !u.suspended })
                            }
                          >
                            {u.suspended ? 'Reactivate' : 'Suspend'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 pb-4">
              <Pagination page={usersPage.page} totalPages={usersPage.totalPages} onPageChange={setPage} />
            </div>
          </Card>
        )}

        {/* Items Moderation */}
        {tab === 'items' && itemsPage && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-5">Item</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Flag Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {itemsPage.content.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#172033]">{item.title}</p>
                        <p className="text-xs text-slate-500">Reporter: {item.reporterName}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <ItemTypeBadge type={item.type} />
                      </td>
                      <td className="py-3.5 px-4">
                        <ItemStatusBadge status={item.status} />
                      </td>
                      <td className="py-3.5 px-4">
                        {item.flagged ? (
                          <Badge variant="danger">Flagged</Badge>
                        ) : (
                          <Badge variant="neutral">Clean</Badge>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Button
                          variant={item.flagged ? 'outline' : 'secondary'}
                          size="sm"
                          onClick={() => flagMutation.mutate({ itemId: item.id, flagged: !item.flagged })}
                        >
                          <ShieldAlert className="h-3.5 w-3.5" />
                          {item.flagged ? 'Clear Flag' : 'Flag Report'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 pb-4">
              <Pagination page={itemsPage.page} totalPages={itemsPage.totalPages} onPageChange={setPage} />
            </div>
          </Card>
        )}

        {/* Audit Logs */}
        {tab === 'audit' && auditPage && (
          <Card className="overflow-hidden">
            <div className="divide-y divide-slate-100">
              {auditPage.content.map((log) => (
                <div key={log.id} className="p-4 flex items-start justify-between gap-4 text-sm">
                  <div>
                    <span className="text-xs font-semibold text-[#315EF5]">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <p className="text-[#172033] mt-0.5">{log.details}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Actor: {log.actorEmail} &middot; Target: {log.targetType} ({log.targetId})
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 tabular-nums">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
            <div className="px-5 pb-4">
              <Pagination page={auditPage.page} totalPages={auditPage.totalPages} onPageChange={setPage} />
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
};
