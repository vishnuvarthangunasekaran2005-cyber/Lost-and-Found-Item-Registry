import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { uploadService } from '../../services/uploadService';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../services/api';
import { resolveMediaUrl } from '../../utils/format';

interface ImageUploadDropzoneProps {
  urls: string[];
  onChange: (urls: string[]) => void;
  folder?: string;
  maxFiles?: number;
  label?: string;
}

export const ImageUploadDropzone: React.FC<ImageUploadDropzoneProps> = ({
  urls,
  onChange,
  folder = 'items',
  maxFiles = 5,
  label = 'Upload Photos',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).slice(0, maxFiles - urls.length);
    if (files.length === 0) {
      showToast(`Maximum ${maxFiles} images allowed`, 'warning');
      return;
    }

    setUploading(true);
    try {
      const uploadedUrls = await uploadService.uploadImages(files, folder);
      onChange([...urls, ...uploadedUrls]);
      showToast(`${uploadedUrls.length} image(s) uploaded`, 'success');
    } catch (err) {
      showToast('Upload failed', 'error', getApiErrorMessage(err));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const removeUrl = (index: number) => {
    onChange(urls.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-medium text-[#172033]">{label}</label>
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        className="border-2 border-dashed border-slate-200 hover:border-[#315EF5]/50 rounded-xl p-5 text-center cursor-pointer bg-slate-50/60 hover:bg-[#EEF3FF]/40 transition-colors"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="flex flex-col items-center">
          {uploading ? (
            <Loader2 className="h-6 w-6 text-[#315EF5] animate-spin mb-2" />
          ) : (
            <ImagePlus className="h-6 w-6 text-[#315EF5] mb-2" />
          )}
          <p className="text-sm font-medium text-[#172033]">
            {uploading ? 'Uploading images...' : 'Click to select photos'}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            JPEG, PNG, or WebP up to 5MB each ({urls.length}/{maxFiles})
          </p>
        </div>
      </div>

      {urls.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
          {urls.map((url, idx) => (
            <div
              key={url + idx}
              className="relative group h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
            >
              <img src={resolveMediaUrl(url)} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeUrl(idx)}
                className="absolute top-1 right-1 h-6 w-6 rounded-full bg-[#172033]/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
