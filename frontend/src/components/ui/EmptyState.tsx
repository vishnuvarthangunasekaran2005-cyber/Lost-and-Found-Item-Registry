import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white border border-dashed border-slate-200 rounded-[14px]">
      <div className="h-12 w-12 rounded-2xl bg-[#EEF3FF] text-[#315EF5] flex items-center justify-center mb-4">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-[#172033]">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mt-1.5">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
