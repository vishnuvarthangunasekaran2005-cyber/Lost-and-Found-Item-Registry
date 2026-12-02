import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Lock, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#172033] dark:bg-black text-slate-300 dark:text-zinc-200 border-t border-slate-800 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center gap-2.5 text-white">
            <div className="h-8 w-8 rounded-xl bg-[#315EF5] dark:bg-sky-300 flex items-center justify-center dark:text-black">
              <Compass className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight">Lost and Found Item Registry</span>
          </div>
          <p className="text-sm text-slate-400 dark:text-zinc-300 max-w-md leading-relaxed">
            Lost and Found Item Registry built with weighted matching, human-verified ownership
            claims, private evidence protection, and dual-party recovery confirmation.
          </p>
          <div className="flex items-center gap-4 pt-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#315EF5]" />
              Private Contact Protection
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#315EF5]" />
              Audit-Logged Verification
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">Platform</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/browse" className="hover:text-white transition-colors">Browse Registry</Link></li>
            <li><Link to="/report?type=LOST" className="hover:text-white transition-colors">Report Lost Item</Link></li>
            <li><Link to="/report?type=FOUND" className="hover:text-white transition-colors">Report Found Item</Link></li>
            <li><Link to="/dashboard" className="hover:text-white transition-colors">User Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">Account</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Create Account</Link></li>
            <li><Link to="/matches" className="hover:text-white transition-colors">Smart Matches</Link></li>
            <li><Link to="/claims" className="hover:text-white transition-colors">Ownership Claims</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
          <span>&copy; {new Date().getFullYear()} Lost and Found Item Registry. All rights reserved.</span>
          <span>Production-ready Spring Boot 3 + React + MongoDB</span>
        </div>
      </div>
    </footer>
  );
};
