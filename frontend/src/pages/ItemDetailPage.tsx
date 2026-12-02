import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit3,
  Lock,
  MapPin,
  MessageSquare,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { itemService } from '../services/itemService';
import { claimService } from '../services/claimService';
import { messagingService } from '../services/messagingService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { claimSchema } from '../schemas';
import { CATEGORY_LABELS } from '../utils/constants';
import { formatDate } from '../utils/format';
import { ImageGallery } from '../components/common/ImageGallery';
import { ItemStatusBadge, ItemTypeBadge } from '../components/common/StatusBadge';
import { ImageUploadDropzone } from '../components/common/ImageUploadDropzone';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Textarea } from '../components/ui/Textarea';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';

type ClaimForm = z.infer<typeof claimSchema>;

export const ItemDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [evidenceUrls, setEvidenceUrls] = useState<string[]>([]);

  const { data: item, isLoading } = useQuery({
    queryKey: ['item', id],
    queryFn: () => itemService.getById(id!),
    enabled: Boolean(id),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClaimForm>({
    resolver: zodResolver(claimSchema),
  });

  const submitClaimMutation = useMutation({
    mutationFn: (values: ClaimForm) =>
      claimService.submit({
        itemId: item!.id,
        ownershipProofDescription: values.ownershipProofDescription,
        verificationAnswer: values.verificationAnswer,
        privateEvidenceUrls: evidenceUrls,
      }),
    onSuccess: () => {
      showToast('Claim submitted', 'success', 'The item reporter will review your verification details.');
      setClaimModalOpen(false);
      reset();
      setEvidenceUrls([]);
      queryClient.invalidateQueries({ queryKey: ['claims-submitted'] });
      navigate('/claims');
    },
    onError: (err) => {
      showToast('Unable to submit claim', 'error', getApiErrorMessage(err));
    },
  });

  const startChatMutation = useMutation({
    mutationFn: () =>
      messagingService.startOrGetConversation({
        recipientId: item!.reporterId,
        itemId: item!.id,
      }),
    onSuccess: (conv) => {
      navigate(`/messages?conversationId=${conv.id}`);
    },
    onError: (err) => {
      showToast('Could not open conversation', 'error', getApiErrorMessage(err));
    },
  });

  const closeMutation = useMutation({
    mutationFn: () => itemService.close(item!.id),
    onSuccess: () => {
      showToast('Report closed', 'info');
      queryClient.invalidateQueries({ queryKey: ['item', id] });
    },
    onError: (err) => showToast('Error', 'error', getApiErrorMessage(err)),
  });

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
          <Skeleton className="h-6 w-32" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Skeleton className="h-96 rounded-[14px]" />
            <Skeleton className="h-96 rounded-[14px]" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!item) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h2 className="text-xl font-bold text-[#172033]">Item not found</h2>
          <Link to="/browse" className="text-sm text-[#315EF5] hover:underline mt-2 inline-block">
            Back to registry
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const isOwner = user?.id === item.reporterId;
  const canClaim =
    isAuthenticated &&
    !isOwner &&
    item.status !== 'RECOVERED' &&
    item.status !== 'CLOSED';

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <Link
          to="/browse"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#172033] mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <ImageGallery images={item.imageUrls} title={item.title} />
          </div>

          <div className="lg:col-span-5 space-y-5">
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <ItemTypeBadge type={item.type} />
                <ItemStatusBadge status={item.status} />
                <span className="text-xs font-medium text-slate-500 ml-auto">
                  {CATEGORY_LABELS[item.category]}
                </span>
              </div>

              <h1 className="text-2xl font-bold text-[#172033]">{item.title}</h1>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed whitespace-pre-line">
                {item.description}
              </p>

              <div className="mt-6 pt-5 border-t border-slate-100 space-y-3 text-sm">
                <div className="flex items-center gap-3 text-slate-600">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>
                    <strong className="text-[#172033] font-medium">{item.location}</strong>, {item.city}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Incident date: {formatDate(item.incidentDate)}</span>
                </div>
                {item.approximateTime && (
                  <div className="flex items-center gap-3 text-slate-600">
                    <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>Approximate time: {item.approximateTime}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-slate-600">
                  <UserIcon className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Reported by {item.reporterName}</span>
                </div>
              </div>

              {item.privateIdentifyingDetails && (
                <div className="mt-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900">
                  <div className="flex items-center gap-1.5 font-semibold mb-1">
                    <Lock className="h-3.5 w-3.5" />
                    Private Identifying Details (Visible Only to You)
                  </div>
                  <p>{item.privateIdentifyingDetails}</p>
                </div>
              )}

              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col gap-2.5">
                {isOwner ? (
                  <div className="flex gap-2.5">
                    <Link to={`/items/${item.id}/edit`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        <Edit3 className="h-4 w-4" />
                        Edit Report
                      </Button>
                    </Link>
                    {item.status !== 'CLOSED' && item.status !== 'RECOVERED' && (
                      <Button
                        variant="secondary"
                        onClick={() => closeMutation.mutate()}
                        loading={closeMutation.isPending}
                      >
                        Close Report
                      </Button>
                    )}
                  </div>
                ) : isAuthenticated ? (
                  <>
                    {canClaim && (
                      <Button onClick={() => setClaimModalOpen(true)} size="lg" className="w-full">
                        <ShieldCheck className="h-4 w-4" />
                        Submit Ownership Claim
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full"
                      loading={startChatMutation.isPending}
                      onClick={() => startChatMutation.mutate()}
                    >
                      <MessageSquare className="h-4 w-4" />
                      Message {item.reporterName.split(' ')[0]}
                    </Button>
                  </>
                ) : (
                  <Link to="/login">
                    <Button size="lg" className="w-full">
                      Sign in to Claim or Message
                    </Button>
                  </Link>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Ownership Claim Modal */}
      <Modal
        open={claimModalOpen}
        onClose={() => setClaimModalOpen(false)}
        title="Submit Ownership Claim"
        description="Your private evidence and verification answers are only shared with the item reporter and administrators."
      >
        <form
          onSubmit={handleSubmit((vals) => submitClaimMutation.mutate(vals))}
          className="space-y-4"
        >
          {item.verificationQuestion && (
            <div className="p-3.5 rounded-xl bg-[#EEF3FF] border border-[#315EF5]/20">
              <p className="text-xs font-semibold text-[#315EF5] mb-1">Verification Question</p>
              <p className="text-sm text-[#172033]">{item.verificationQuestion}</p>
            </div>
          )}

          {item.verificationQuestion && (
            <Input
              label="Your Answer"
              placeholder="Answer the verification question..."
              error={errors.verificationAnswer?.message}
              {...register('verificationAnswer')}
            />
          )}

          <Textarea
            label="Ownership Proof Description"
            rows={4}
            placeholder="Describe unique marks, serial numbers, contents, or purchase details..."
            error={errors.ownershipProofDescription?.message}
            {...register('ownershipProofDescription')}
          />

          <ImageUploadDropzone
            label="Private Evidence Photos (Receipts, Serial Tags, etc.)"
            urls={evidenceUrls}
            onChange={setEvidenceUrls}
            folder="evidence"
            maxFiles={4}
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setClaimModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitClaimMutation.isPending}>
              Submit Claim
            </Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
};
