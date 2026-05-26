'use client';

import React, { useEffect, useState, useRef } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../store/useAuthStore';
import { useSocket } from '../hooks/useSocket';

// Create a component that boots up our Socket.io hook inside the providers
const SocketHydrator = ({ children }: { children: React.ReactNode }) => {
  useSocket(); // Actively establishes connection and attaches cache invalidators
  return <>{children}</>;
};

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false, // Prevents aggressive background refetches
            retry: 1,
            staleTime: 5000,
          },
        },
      })
  );

  const { checkAuth, isLoading } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    checkAuth().finally(() => {
      setMounted(true);
    });
  }, [checkAuth]);

  // Handle server-side matching hydration issues
  if (!mounted || isLoading) {
    return (
      <QueryClientProvider client={queryClient}>
        <div className="min-h-screen bg-[#07090e] flex flex-col items-center justify-center space-y-4">
          <div className="relative w-12 h-12">
            <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-500/20 rounded-full"></div>
            <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div className="text-indigo-400 font-semibold tracking-wider text-sm font-sans animate-pulse">
            LOADING TASKFLOW...
          </div>
        </div>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SocketHydrator>{children}</SocketHydrator>
    </QueryClientProvider>
  );
}
