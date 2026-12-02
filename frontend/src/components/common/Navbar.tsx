import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, MessageSquare, Moon, PlusCircle, Search, ShieldCheck, Sun, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../ui/Button';
import { NotificationBell } from './NotificationBell';
import { cn } from '../../utils/cn';

export const Navbar: React.FC = () => {
  const { isAuthenticated, user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5',
      isActive
        ? 'bg-[#EEF3FF] text-[#315EF5] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
        : 'text-slate-600 hover:text-[#172033] hover:bg-slate-100/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/60'
    );

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0D111A]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-7">
          <Link to="/" className="flex items-center">
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#172033] dark:text-slate-50">
              Lost and Found Item Registry
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/browse" className={navLinkClass}>
              <Search className="h-3.5 w-3.5" />
              Browse
            </NavLink>
            <NavLink to="/report" className={navLinkClass}>
              <PlusCircle className="h-3.5 w-3.5" />
              Report Item
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="h-9 w-9 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-center justify-center text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle dark/light theme"
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[#38BDF8]" /> : <Moon className="h-4 w-4" />}
          </button>

          {isAuthenticated ? (
            <>
              <NotificationBell />
              <Link to="/messages">
                <Button variant="outline" size="sm">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Messages
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="primary" size="sm">
                  {user?.fullName.split(' ')[0]}
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>

        <div className="md:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[#38BDF8]" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D111A] px-4 py-4 space-y-2">
          <Link to="/browse" onClick={() => setMobileOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-[#172033] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800">
            Browse Items
          </Link>
          <Link to="/report" onClick={() => setMobileOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-[#172033] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800">
            Report Lost / Found
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-[#172033] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800">
                Dashboard
              </Link>
              <Link to="/messages" onClick={() => setMobileOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-[#172033] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800">
                Messages
              </Link>
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2"
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                  navigate('/');
                }}
              >
                Log out
              </Button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  Sign in
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                <Button variant="primary" size="sm" className="w-full">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
