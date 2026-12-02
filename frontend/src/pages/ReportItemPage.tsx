import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock } from 'lucide-react';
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

type ItemForm = z.infer<typeof itemSchema>;

export const ReportItemPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'FOUND' ? 'FOUND' : 'LOST';
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ItemForm>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      type: initialType,
      category: 'ELECTRONICS',
      incidentDate: new Date().toISOString().split('T')[0],
    },
  });

  const selectedType = watch('type');

  const onSubmit = async (values: ItemForm) => {
    setSubmitting(true);
    try {
      const created = await itemService.create({
        ...values,
        imageUrls,
      });
      showToast('Report published', 'success', 'Smart matching engine checked for potential matches.');
      navigate(`/items/${created.id}`);
    } catch (err) {
      showToast('Failed to publish report', 'error', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">Report Lost or Found Item</h1>
          <p className="text-sm text-slate-500 mt-1">
            Provide clear details so our matching engine can connect you with the right party.
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Lost / Found Switcher */}
            <div>
              <label className="block text-xs font-medium text-[#172033] mb-2">Report Type</label>
              <div className="grid grid-cols-2 gap-3">
                {(['LOST', 'FOUND'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setValue('type', t)}
                    className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                      selectedType === t
                        ? 'bg-[#EEF3FF] border-[#315EF5] text-[#315EF5]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {t === 'LOST' ? 'I Lost Something' : 'I Found Something'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Item Title"
                placeholder="e.g. Silver MacBook Pro 14-inch"
                error={errors.title?.message}
                {...register('title')}
              />
              <Select label="Category" error={errors.category?.message} {...register('category')}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </Select>
            </div>

            <Textarea
              label="Public Description"
              rows={4}
              placeholder="Color, brand, size, condition, and where it was seen..."
              error={errors.description?.message}
              {...register('description')}
            />

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#172033]">
                <Lock className="h-3.5 w-3.5 text-[#315EF5]" />
                Private Verification Details (Hidden from Public)
              </div>
              <Textarea
                label="Private Identifying Details"
                rows={2}
                placeholder="Serial number, engraved initials, exact wallet contents..."
                hint="Only visible to you and administrators."
                error={errors.privateIdentifyingDetails?.message}
                {...register('privateIdentifyingDetails')}
              />
              <Input
                label="Verification Question for Claimants (optional)"
                placeholder="e.g. What sticker is inside the laptop lid?"
                error={errors.verificationQuestion?.message}
                {...register('verificationQuestion')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Specific Location / Landmark"
                placeholder="e.g. Salesforce Transit Center, Gate 4"
                error={errors.location?.message}
                {...register('location')}
              />
              <Input
                label="City"
                placeholder="e.g. San Francisco"
                error={errors.city?.message}
                {...register('city')}
              />
              <Input
                label="Incident Date"
                type="date"
                error={errors.incidentDate?.message}
                {...register('incidentDate')}
              />
              <Input
                label="Approximate Time (optional)"
                placeholder="e.g. 18:30"
                error={errors.approximateTime?.message}
                {...register('approximateTime')}
              />
            </div>

            <ImageUploadDropzone
              label="Item Photos (optional, up to 5)"
              urls={imageUrls}
              onChange={setImageUrls}
              folder="items"
            />

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting} size="lg">
                Publish Report
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppLayout>
  );
};
