import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  ...props
}) => {
  const variants = {
    primary:
      'bg-[#315EF5] text-white hover:bg-[#244BD8] focus:ring-[#315EF5]/30 shadow-sm dark:bg-[#38BDF8] dark:text-[#0B0E14] dark:font-semibold dark:hover:bg-[#7DD3FC] dark:focus:ring-[#38BDF8]/30',
    secondary:
      'bg-[#172033] text-white hover:bg-[#24304A] focus:ring-[#172033]/30 shadow-sm dark:bg-[#1E293B] dark:text-slate-100 dark:border dark:border-slate-700/80 dark:hover:bg-[#283548]',
    outline:
      'bg-white text-[#172033] border border-slate-200 hover:bg-slate-50 focus:ring-slate-200 dark:bg-[#111622] dark:text-slate-200 dark:border-slate-700/80 dark:hover:bg-[#182032]',
    ghost:
      'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-[#172033] focus:ring-slate-200 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/30 shadow-sm dark:bg-red-500/90 dark:hover:bg-red-500',
  };

  const sizes = {
    sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
    md: 'h-10 px-4 text-sm rounded-xl gap-2',
    lg: 'h-11 px-6 text-sm rounded-xl gap-2',
  };

  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
};
