import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps {
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ className, children, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-white dark:bg-[#111622] border border-slate-200/80 dark:border-slate-800/90 rounded-[14px] shadow-card dark:text-slate-100',
        onClick && 'cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors',
        className
      )}
    >
      {children}
    </div>
  );
};
