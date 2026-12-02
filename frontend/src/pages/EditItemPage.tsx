import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppLayout } from '../layouts/AppLayout';
import { itemSchema } from '../schemas';
import { itemService } from '../services/itemService';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { CATEGORIES, CATEGORY_LABELS } from '../utils/constants';
import { ImageUploadDropzone } from '../components/common/ImageUploadDropzone';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';

type ItemForm = z.infer<typeof itemSchema>;

export const EditItemPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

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
  } = useForm<ItemForm>({
    resolver: zodResolver(itemSchema),
  });

  useEffect(() => {
    if (item) {
      reset({
        type: item.type,
        title: item.title,
        category: item.category,
        description: item.description,
        privateIdentifyingDetails: item.privateIdentifyingDetails || '',
        verificationQuestion: item.verificationQuestion || '',
        location: item.location,
        city: item.city,
        incidentDate: item.incidentDate,
        approximateTime: item.approximateTime || '',
      });
      setImageUrls(item.imageUrls || []);
    }
  }, [item, reset]);

  const onSubmit = async (values: ItemForm) => {
    setSubmitting(true);
    try {
      await itemService.update(id!, { ...values, imageUrls });
      showToast('Report updated', 'success');
      navigate(`/items/${id}`);
    } catch (err) {
      showToast('Update failed', 'error', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-3xl mx-auto">
          <Skeleton className="h-96 rounded-[14px]" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-[#172033]">Edit Item Report</h1>
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Title" error={errors.title?.message} {...register('title')} />
              <Select label="Category" error={errors.category?.message} {...register('category')}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </Select>
            </div>
            <Textarea label="Description" rows={4} error={errors.description?.message} {...register('description')} />
            <Textarea
              label="Private Identifying Details"
              rows={2}
              error={errors.privateIdentifyingDetails?.message}
              {...register('privateIdentifyingDetails')}
            />
            <Input
              label="Verification Question"
              error={errors.verificationQuestion?.message}
              {...register('verificationQuestion')}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Location" error={errors.location?.message} {...register('location')} />
              <Input label="City" error={errors.city?.message} {...register('city')} />
              <Input label="Incident Date" type="date" error={errors.incidentDate?.message} {...register('incidentDate')} />
              <Input label="Approximate Time" error={errors.approximateTime?.message} {...register('approximateTime')} />
            </div>
            <ImageUploadDropzone urls={imageUrls} onChange={setImageUrls} folder="items" />
            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppLayout>
  );
};
