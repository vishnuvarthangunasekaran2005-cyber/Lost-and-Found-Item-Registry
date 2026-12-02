import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Package } from 'lucide-react';
import { Item } from '../../types';
import { CATEGORY_LABELS } from '../../utils/constants';
import { formatDate, resolveMediaUrl } from '../../utils/format';
import { ItemStatusBadge, ItemTypeBadge } from './StatusBadge';

export const ItemCard: React.FC<{ item: Item }> = ({ item }) => {
  const thumb = item.imageUrls?.[0] ? resolveMediaUrl(item.imageUrls[0]) : null;

  return (
    <Link
      to={`/items/${item.id}`}
      className="group bg-white dark:bg-[#111622] border border-slate-200/80 dark:border-slate-800/90 rounded-[14px] overflow-hidden shadow-card hover:shadow-elevated hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 flex flex-col"
    >
      <div className="relative h-44 bg-slate-100 dark:bg-[#0D111A] overflow-hidden">
        {thumb ? (
          <img
            src={thumb}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50 dark:bg-[#0D111A]">
            <Package className="h-9 w-9 mb-1.5 text-slate-300 dark:text-slate-600" />
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              {CATEGORY_LABELS[item.category]}
            </span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <ItemTypeBadge type={item.type} />
        </div>
        <div className="absolute top-3 right-3">
          <ItemStatusBadge status={item.status} />
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#315EF5] dark:text-[#38BDF8]">
          {CATEGORY_LABELS[item.category]}
        </span>
        <h3 className="text-sm font-semibold text-[#172033] dark:text-slate-100 mt-1 line-clamp-1 group-hover:text-[#315EF5] dark:group-hover:text-[#38BDF8] transition-colors">
          {item.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 flex-1">{item.description}</p>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{item.city}</span>
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {formatDate(item.incidentDate)}
          </span>
        </div>
      </div>
    </Link>
  );
};
