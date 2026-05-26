'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/useAuthStore';
import { Search, Menu, LogOut, ChevronDown, Bell, CheckSquare } from 'lucide-react';

interface NavbarProps {
  setMobileOpen: (open: boolean) => void;
  title?: string;
  onSearch?: (term: string) => void;
}

export default function Navbar({ setMobileOpen, title = 'Workspace Overview', onSearch }: NavbarProps) {
  const { user, logout } = useAuthStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    if (onSearch) {
      onSearch(term);
    }
  };

  return (
    <header className="h-16 px-6 bg-[#07090e]/80 dark:bg-[#07090e]/80 light:bg-slate-50/80 backdrop-blur-md border-b border-white/5 light:border-black/5 flex items-center justify-between sticky top-0 z-20 font-sans">
      {/* Page Title & Hamburger */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="md:hidden p-1.5 text-gray-400 hover:text-white light:text-slate-500 light:hover:text-slate-800 hover:bg-white/5 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-sm font-bold text-white light:text-slate-800 tracking-wide font-display md:text-base">
          {title}
        </h1>
      </div>

      {/* Global Search Bar */}
      <div className="hidden sm:block flex-1 max-w-md mx-8 relative">
        <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Quick search tasks by title or tags..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="w-full text-xs bg-white/5 border border-white/5 focus:border-indigo-500/50 rounded-lg pl-9 pr-4 py-2 text-gray-200 light:bg-slate-100 light:border-black/5 light:text-slate-700 light:focus:border-indigo-500 placeholder-gray-500 focus:outline-none transition-all"
        />
      </div>

      {/* Action controls & Dropdown */}
      <div className="flex items-center space-x-4 relative">
        <button className="p-1.5 text-gray-400 hover:text-white light:text-slate-500 light:hover:text-slate-800 hover:bg-white/5 rounded-lg transition-all relative">
          <Bell className="w-4 h-4" />
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 absolute top-1 right-1" />
        </button>

        {/* Profile Dropper */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center space-x-2 p-1 hover:bg-white/5 rounded-lg transition-all"
          >
            <img
              src={user?.avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=TF'}
              alt="Profile"
              className="w-7 h-7 rounded-full bg-indigo-500/10 border border-white/5"
            />
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-white/5 bg-[#0d0f17] shadow-xl z-40 p-1 animate-fade-in font-sans">
                <div className="px-3 py-2 border-b border-white/5">
                  <p className="text-xs font-bold text-gray-200">{user?.name}</p>
                  <p className="text-[9px] text-gray-500 truncate mt-0.5">{user?.email}</p>
                </div>
                <div className="py-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 rounded-lg transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
