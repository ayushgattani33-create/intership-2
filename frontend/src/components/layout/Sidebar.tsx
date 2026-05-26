'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/useAuthStore';
import {
  CheckSquare,
  BarChart3,
  Layers,
  LogOut,
  Sun,
  Moon,
  Wifi,
  Menu,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export default function Sidebar({ mobileOpen, setMobileOpen }: SidebarProps) {
  const pathname = usePathname();
  const { logout, user } = useAuthStore();
  const router = useRouter();
  const [isLightMode, setIsLightMode] = useState(false);

  // Initialize theme from storage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    
    if (savedTheme === 'light' || (!savedTheme && systemPrefersLight)) {
      document.documentElement.classList.add('light');
      setIsLightMode(true);
    } else {
      document.documentElement.classList.remove('light');
      setIsLightMode(false);
    }
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    if (root.classList.contains('light')) {
      root.classList.remove('light');
      localStorage.setItem('theme', 'dark');
      setIsLightMode(false);
    } else {
      root.classList.add('light');
      localStorage.setItem('theme', 'light');
      setIsLightMode(true);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const navItems = [
    {
      name: 'Overview',
      path: '/dashboard',
      icon: BarChart3,
    },
    {
      name: 'Kanban Board',
      path: '/dashboard/kanban',
      icon: Layers,
    },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between py-6 px-4 font-sans bg-[#0d0f17] border-r border-white/5 dark:bg-[#0d0f17] light:bg-white light:border-black/5 text-gray-200 light:text-slate-800">
      <div className="space-y-7">
        {/* Brand */}
        <div className="flex items-center justify-between px-2">
          <Link href="/dashboard" className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-500/20">
              <CheckSquare className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-display font-bold text-base text-white light:text-slate-800">TaskFlow</span>
          </Link>
          {setMobileOpen && (
            <button
              onClick={() => setMobileOpen(false)}
              className="md:hidden p-1 text-gray-400 hover:text-white rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation List */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setMobileOpen && setMobileOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  isActive
                    ? 'bg-indigo-500/10 text-indigo-400 border-l-2 border-indigo-500 light:bg-indigo-500/5'
                    : 'text-gray-400 hover:text-white hover:bg-white/5 light:text-slate-500 light:hover:text-slate-900 light:hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-gray-500 light:text-slate-400'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer actions */}
      <div className="space-y-4 pt-4 border-t border-white/5 light:border-black/5">
        {/* Real-time Indicator */}
        <div className="flex items-center justify-between px-3 py-2 bg-emerald-500/5 border border-emerald-500/10 rounded-lg">
          <div className="flex items-center space-x-2 text-[10px] text-emerald-400 font-semibold tracking-wider uppercase">
            <Wifi className="w-3.5 h-3.5 animate-pulse" />
            <span>Real-time Sync</span>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
        </div>

        {/* Light / Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/5 light:text-slate-500 light:hover:text-slate-900 light:hover:bg-slate-100 transition-all"
        >
          <span className="flex items-center space-x-3">
            {isLightMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-500" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-400" />
                <span>Dark Mode</span>
              </>
            )}
          </span>
          <span className="text-[10px] text-gray-600 light:text-slate-400 uppercase tracking-widest font-mono">
            {isLightMode ? 'light' : 'dark'}
          </span>
        </button>

        {/* User Card */}
        <div className="flex items-center justify-between px-2 pt-2">
          <div className="flex items-center space-x-2">
            <img
              src={user?.avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=TF'}
              alt="Avatar"
              className="w-7 h-7 rounded-full bg-indigo-500/10 border border-white/5"
            />
            <div className="max-w-[100px] truncate">
              <p className="text-xs font-bold text-gray-200 light:text-slate-800 truncate">{user?.name}</p>
              <p className="text-[9px] text-gray-500 light:text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 text-gray-400 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 h-screen fixed top-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen && setMobileOpen(false)} />
          <aside className="w-64 h-full relative z-10 animate-fade-in">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
