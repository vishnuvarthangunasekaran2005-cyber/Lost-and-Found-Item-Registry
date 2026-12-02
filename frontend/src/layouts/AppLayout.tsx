import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckSquare,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useWebSocket } from '../context/WebSocketContext';
import { NotificationBell } from '../components/common/NotificationBell';
import { cn } from '../utils/cn';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { connected } = useWebSocket();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/report', label: 'Report Item', icon: PlusCircle },
    { to: '/my-reports', label: 'My Reports', icon: FileText },
    { to: '/matches', label: 'Smart Matches', icon: Sparkles },
    { to: '/claims', label: 'Claims & Handover', icon: CheckSquare },
    { to: '/messages', label: 'Messages', icon: MessageSquare },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/browse', label: 'Browse Registry', icon: Search },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-[#111622] border-r border-slate-200/80 dark:border-slate-800/90">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/90">
        <Link to="/" className="flex items-center">
          <span className="font-display text-sm font-bold tracking-tight text-[#172033] dark:text-slate-50 leading-tight">
            Lost &amp; Found Registry
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#EEF3FF] text-[#315EF5] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#172033] dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </NavLink>
          );
        })}

        {isAdmin && (
          <div className="pt-3 mt-3 border-t border-slate-100">
            <NavLink
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#172033] text-white'
                    : 'text-[#172033] hover:bg-slate-100'
                )
              }
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Admin Console
            </NavLink>
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-slate-100 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-slate-50 flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#172033] truncate">{user?.fullName}</p>
            <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
          </div>
          <span
            title={connected ? 'Real-time connected' : 'Reconnecting...'}
            className="shrink-0 ml-2"
          >
            {connected ? (
              <Wifi className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-slate-400" />
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF9F6] dark:bg-[#0B0E14] dark:text-slate-100 transition-colors">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">
            <SidebarContent />
          </div>
          <div
            className="flex-1 bg-[#172033]/40"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 dark:bg-[#111622]/95 backdrop-blur border-b border-slate-200/80 dark:border-slate-800/90 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-300 hidden sm:inline">
              Lost and Found Item Registry
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle dark/light theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[#38BDF8]" /> : <Moon className="h-4 w-4" />}
            </button>
            <NotificationBell />
            <Link
              to="/report"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#315EF5] dark:bg-[#38BDF8] text-white dark:text-[#0B0E14] text-xs font-semibold hover:bg-[#244BD8] dark:hover:bg-[#7DD3FC] transition-colors"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              New Report
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
