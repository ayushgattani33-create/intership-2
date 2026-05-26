'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../../store/useAuthStore';
import { CheckSquare, Lock, Mail, User as UserIcon, ArrowRight, AlertCircle } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Provide a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type RegisterInputs = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: registerUser, error, clearError, isAuthenticated } = useAuthStore();
  const [formLoading, setFormLoading] = useState(false);
  const router = useRouter();

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInputs>({
    resolver: zodResolver(registerSchema),
  });

  useEffect(() => {
    clearError();
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, clearError, router]);

  const onSubmit = async (data: RegisterInputs) => {
    setFormLoading(true);
    try {
      await registerUser(data.name, data.email, data.password);
      router.push('/dashboard');
    } catch (err) {
      // Handled by auth store error state
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-gray-100 flex flex-col items-center justify-center p-6 relative font-sans">
      {/* Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md p-8 rounded-2xl border border-white/5 bg-[#0d0f17]/90 shadow-2xl relative backdrop-blur-md"
      >
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center space-x-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white">TaskFlow</span>
          </Link>
          <h2 className="text-xl font-bold tracking-tight text-white">Create your account</h2>
          <p className="text-xs text-gray-400 mt-1">Get started with your free developer workspace</p>
        </div>

        {/* Global Error Banner */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-start space-x-2 text-xs text-red-400 mb-6 overflow-hidden"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4.5">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Full Name
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="John Doe"
                {...registerField('name')}
                className={`w-full bg-[#07090e] border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none transition-all ${
                  errors.name ? 'border-red-500/50 focus:border-red-500' : 'border-white/5 focus:border-indigo-500/50'
                }`}
              />
            </div>
            {errors.name && (
              <p className="text-[10px] text-red-400">
                <span>{errors.name.message}</span>
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="you@example.com"
                {...registerField('email')}
                className={`w-full bg-[#07090e] border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none transition-all ${
                  errors.email ? 'border-red-500/50 focus:border-red-500' : 'border-white/5 focus:border-indigo-500/50'
                }`}
              />
            </div>
            {errors.email && (
              <p className="text-[10px] text-red-400">
                <span>{errors.email.message}</span>
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="••••••••"
                {...registerField('password')}
                className={`w-full bg-[#07090e] border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none transition-all ${
                  errors.password ? 'border-red-500/50 focus:border-red-500' : 'border-white/5 focus:border-indigo-500/50'
                }`}
              />
            </div>
            {errors.password && (
              <p className="text-[10px] text-red-400">
                <span>{errors.password.message}</span>
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={formLoading}
            className="w-full glow-btn py-3 text-xs flex items-center justify-center space-x-2 rounded-lg font-semibold disabled:opacity-50 mt-2"
          >
            {formLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Create Free Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-xs text-gray-400">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo-400 font-semibold hover:underline">
              Log in instead
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
