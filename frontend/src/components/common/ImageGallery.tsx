import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Package } from 'lucide-react';
import { resolveMediaUrl } from '../../utils/format';

export const ImageGallery: React.FC<{ images: string[]; title: string }> = ({ images, title }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="h-80 bg-slate-50 border border-slate-200/80 rounded-[14px] flex flex-col items-center justify-center text-slate-400">
        <Package className="h-12 w-12 text-slate-300 mb-2" />
        <p className="text-sm font-medium text-slate-500">No photos provided for this report</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative h-80 sm:h-96 bg-slate-100 border border-slate-200/80 rounded-[14px] overflow-hidden">
        <img
          src={resolveMediaUrl(images[activeIndex])}
          alt={`${title} photo ${activeIndex + 1}`}
          className="w-full h-full object-contain bg-slate-900/5"
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev - 1 + images.length) % images.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 border border-slate-200 flex items-center justify-center text-[#172033] hover:bg-white shadow-sm"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % images.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 border border-slate-200 flex items-center justify-center text-[#172033] hover:bg-white shadow-sm"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {images.map((url, idx) => (
            <button
              key={url + idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`h-16 w-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                idx === activeIndex ? 'border-[#315EF5]' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={resolveMediaUrl(url)} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
