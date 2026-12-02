import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, CheckSquare, FilePlus2, History, Lock, XCircle } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { claimService } from '../services/claimService';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { AuditLog, Claim } from '../types';
import { formatDateTime, resolveMediaUrl } from '../utils/format';
import { ClaimStatusBadge } from '../components/common/StatusBadge';
import { ImageUploadDropzone } from '../components/common/ImageUploadDropzone';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { Textarea } from '../components/ui/Textarea';
import { Skeleton } from '../components/ui/Skeleton';

export const ClaimsPage: React.FC = () => {
  const [tab, setTab] = useState<'received' | 'submitted'>('received');
  const [reviewTarget, setReviewTarget] = useState<{ claim: Claim; approved: boolean } | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [evidenceTarget, setEvidenceTarget] = useState<Claim | null>(null);
  const [evidenceUrls, setEvidenceUrls] = useState<string[]>([]);
  const [additionalNote, setAdditionalNote] = useState('');
  const [auditLogs, setAuditLogs] = useState<AuditLog[] | null>(null);

  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: received = [], isLoading: loadingReceived } = useQuery({
    queryKey: ['claims-received'],
    queryFn: claimService.getReceived,
  });

  const { data: submitted = [], isLoading: loadingSubmitted } = useQuery({
    queryKey: ['claims-submitted'],
    queryFn: claimService.getSubmitted,
  });

  const reviewMutation = useMutation({
    mutationFn: ({ claimId, approved, notes }: { claimId: string; approved: boolean; notes: string }) =>
      claimService.review(claimId, { approved, reviewNotes: notes }),
    onSuccess: (_, vars) => {
      showToast(vars.approved ? 'Claim approved' : 'Claim rejected', 'success');
      setReviewTarget(null);
      setReviewNotes('');
      queryClient.invalidateQueries({ queryKey: ['claims-received'] });
      queryClient.invalidateQueries({ queryKey: ['claims-submitted'] });
    },
    onError: (err) => showToast('Review failed', 'error', getApiErrorMessage(err)),
  });

  const addEvidenceMutation = useMutation({
    mutationFn: ({ claimId, urls, note }: { claimId: string; urls: string[]; note: string }) =>
      claimService.addEvidence(claimId, { evidenceUrls: urls, additionalNote: note }),
    onSuccess: () => {
      showToast('Additional evidence attached', 'success');
      setEvidenceTarget(null);
      setEvidenceUrls([]);
      setAdditionalNote('');
      queryClient.invalidateQueries({ queryKey: ['claims-submitted'] });
    },
    onError: (err) => showToast('Error', 'error', getApiErrorMessage(err)),
  });

  const handoverMutation = useMutation({
    mutationFn: claimService.confirmHandover,
    onSuccess: (updated) => {
      const done = updated.status === 'HANDOVER_CONFIRMED';
      showToast(
        done ? 'Item marked RECOVERED!' : 'Your handover confirmation recorded',
        'success',
        done ? 'Both parties confirmed physical handover.' : 'Waiting for the other party to confirm.'
      );
      queryClient.invalidateQueries({ queryKey: ['claims-received'] });
      queryClient.invalidateQueries({ queryKey: ['claims-submitted'] });
    },
    onError: (err) => showToast('Error', 'error', getApiErrorMessage(err)),
  });

  const openAudit = async (claimId: string) => {
    try {
      const logs = await claimService.getAuditHistory(claimId);
      setAuditLogs(logs);
    } catch (err) {
      showToast('Could not load audit history', 'error', getApiErrorMessage(err));
    }
  };

  const claims = tab === 'received' ? received : submitted;
  const isLoading = tab === 'received' ? loadingReceived : loadingSubmitted;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#172033]">Ownership Claims &amp; Recovery</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Human-verified ownership review and dual-party physical handover confirmation.
            </p>
          </div>
          <div className="inline-flex p-1 bg-white border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('received')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'received' ? 'bg-[#315EF5] text-white' : 'text-slate-600 hover:text-[#172033]'
              }`}
            >
              Received ({received.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('submitted')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'submitted' ? 'bg-[#315EF5] text-white' : 'text-slate-600 hover:text-[#172033]'
              }`}
            >
              Submitted ({submitted.length})
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full rounded-[14px]" />
            <Skeleton className="h-40 w-full rounded-[14px]" />
          </div>
        ) : claims.length > 0 ? (
          <div className="space-y-4">
            {claims.map((claim) => {
              const userConfirmed =
                tab === 'received' ? claim.ownerHandoverConfirmed : claim.claimantHandoverConfirmed;
              const canConfirmHandover =
                (claim.status === 'APPROVED' || claim.status === 'HANDOVER_CONFIRMED') && !userConfirmed;

              return (
                <Card key={claim.id} className="p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-semibold text-[#172033]">{claim.itemTitle}</h3>
                        <ClaimStatusBadge status={claim.status} />
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Claimant: <strong className="text-[#172033]">{claim.claimantName}</strong> &middot; Submitted{' '}
                        {formatDateTime(claim.createdAt)}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => openAudit(claim.id)}>
                      <History className="h-3.5 w-3.5" />
                      Audit Log
                    </Button>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/70 space-y-2 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Ownership Proof
                    </p>
                    <p className="text-[#172033] whitespace-pre-line">{claim.ownershipProofDescription}</p>
                    {claim.verificationAnswer && (
                      <div className="pt-2 border-t border-slate-200/60">
                        <span className="text-xs font-medium text-slate-500">Verification Answer: </span>
                        <span className="text-sm font-medium text-[#172033]">{claim.verificationAnswer}</span>
                      </div>
                    )}
                  </div>

                  {claim.privateEvidenceUrls && claim.privateEvidenceUrls.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-[#315EF5]" />
                        Private Verification Evidence
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {claim.privateEvidenceUrls.map((url, idx) => (
                          <a
                            key={url + idx}
                            href={resolveMediaUrl(url)}
                            target="_blank"
                            rel="noreferrer"
                            className="h-20 w-20 rounded-xl overflow-hidden border border-slate-200 hover:border-[#315EF5]"
                          >
                            <img src={resolveMediaUrl(url)} alt="" className="w-full h-full object-cover" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {claim.reviewNotes && (
                    <p className="text-xs text-slate-600 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200/70">
                      <strong>Review Notes:</strong> {claim.reviewNotes}
                    </p>
                  )}

                  {/* Handover status bar */}
                  {(claim.status === 'APPROVED' || claim.status === 'HANDOVER_CONFIRMED') && (
                    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#EEF3FF]/60 border border-[#315EF5]/20 text-xs">
                      <div className="flex flex-wrap gap-4">
                        <span className={claim.claimantHandoverConfirmed ? 'text-emerald-700 font-semibold' : 'text-slate-600'}>
                          Claimant Handover: {claim.claimantHandoverConfirmed ? 'Confirmed' : 'Pending'}
                        </span>
                        <span className={claim.ownerHandoverConfirmed ? 'text-emerald-700 font-semibold' : 'text-slate-600'}>
                          Reporter Handover: {claim.ownerHandoverConfirmed ? 'Confirmed' : 'Pending'}
                        </span>
                      </div>
                      {canConfirmHandover && (
                        <Button
                          size="sm"
                          loading={handoverMutation.isPending}
                          onClick={() => handoverMutation.mutate(claim.id)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Confirm Physical Handover
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                    {tab === 'received' && claim.status === 'PENDING' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setReviewTarget({ claim, approved: false })}
                        >
                          <XCircle className="h-4 w-4 text-red-600" />
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => setReviewTarget({ claim, approved: true })}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve Claim
                        </Button>
                      </>
                    )}
                    {tab === 'submitted' && claim.status === 'PENDING' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEvidenceTarget(claim)}
                      >
                        <FilePlus2 className="h-4 w-4" />
                        Add Evidence
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={CheckSquare}
            title={tab === 'received' ? 'No claims received' : 'No submitted claims'}
            description={
              tab === 'received'
                ? 'When someone submits an ownership claim for your reported items, it will appear here.'
                : 'Find a matching item in the registry and submit an ownership claim to verify recovery.'
            }
          />
        )}
      </div>

      {/* Review Modal */}
      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={reviewTarget?.approved ? 'Approve Ownership Claim' : 'Reject Ownership Claim'}
        description="This decision is recorded in the item's audit log and notifies the claimant."
      >
        <div className="space-y-4">
          <Textarea
            label="Review Notes / Reason"
            rows={3}
            placeholder={
              reviewTarget?.approved
                ? 'e.g. Serial number and sticker matched our private record.'
                : 'e.g. Verification answer did not match the item details.'
            }
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => setReviewTarget(null)}>
              Cancel
            </Button>
            <Button
              variant={reviewTarget?.approved ? 'primary' : 'danger'}
              loading={reviewMutation.isPending}
              onClick={() =>
                reviewMutation.mutate({
                  claimId: reviewTarget!.claim.id,
                  approved: reviewTarget!.approved,
                  notes: reviewNotes,
                })
              }
            >
              Confirm {reviewTarget?.approved ? 'Approval' : 'Rejection'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Add Evidence Modal */}
      <Modal
        open={Boolean(evidenceTarget)}
        onClose={() => setEvidenceTarget(null)}
        title="Add Verification Evidence"
      >
        <div className="space-y-4">
          <Textarea
            label="Additional Note"
            rows={3}
            placeholder="Provide extra identifying details..."
            value={additionalNote}
            onChange={(e) => setAdditionalNote(e.target.value)}
          />
          <ImageUploadDropzone
            label="Additional Private Evidence Photos"
            urls={evidenceUrls}
            onChange={setEvidenceUrls}
            folder="evidence"
            maxFiles={4}
          />
          <div className="flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => setEvidenceTarget(null)}>
              Cancel
            </Button>
            <Button
              loading={addEvidenceMutation.isPending}
              onClick={() =>
                addEvidenceMutation.mutate({
                  claimId: evidenceTarget!.id,
                  urls: evidenceUrls,
                  note: additionalNote,
                })
              }
            >
              Save Evidence
            </Button>
          </div>
        </div>
      </Modal>

      {/* Audit History Modal */}
      <Modal
        open={Boolean(auditLogs)}
        onClose={() => setAuditLogs(null)}
        title="Claim Audit History"
      >
        <div className="space-y-3">
          {auditLogs?.map((log) => (
            <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
              <div className="flex items-center justify-between font-semibold text-[#172033]">
                <span>{log.action.replace(/_/g, ' ')}</span>
                <span className="text-slate-400 font-normal">{formatDateTime(log.createdAt)}</span>
              </div>
              <p className="text-slate-600 mt-1">{log.details}</p>
              <p className="text-slate-400 mt-0.5">Actor: {log.actorEmail}</p>
            </div>
          ))}
        </div>
      </Modal>
    </AppLayout>
  );
};
