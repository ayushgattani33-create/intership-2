'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/useAuthStore';
import {
  CheckSquare,
  Zap,
  BarChart3,
  Layers,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Clock,
  LayoutGrid,
} from 'lucide-react';

export default function Home() {
  const { isAuthenticated, user } = useAuthStore();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-gray-100 flex flex-col font-sans overflow-x-hidden page-fade-in relative selection:bg-indigo-500 selection:text-white">
      {/* Decorative Gradients */}
      <div className="absolute top-[-10%] left-[-20%] w-[600px] h-[600px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/5 blur-[100px] pointer-events-none" />

      {/* Floating Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#07090e]/70 backdrop-blur-md transition-all duration-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <CheckSquare className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-white bg-clip-text">
              TaskFlow
            </span>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#preview" className="hover:text-white transition-colors">Preview</a>
            <a href="#security" className="hover:text-white transition-colors">Security</a>
          </nav>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <span className="hidden md:inline text-xs text-gray-400">
                  Welcome back, <span className="text-gray-200 font-semibold">{user?.name}</span>
                </span>
                <Link
                  href="/dashboard"
                  className="glow-btn px-4 py-2 text-xs flex items-center space-x-2 rounded-lg"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-xs font-semibold text-gray-300 hover:text-white transition-colors px-3 py-2"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="glow-btn px-4 py-2 text-xs flex items-center space-x-1.5 rounded-lg"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 md:pt-32 md:pb-24 max-w-7xl mx-auto px-6 text-center flex flex-col items-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center max-w-4xl"
        >
          {/* Tag */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full px-4 py-1.5 text-xs font-medium mb-6 backdrop-blur-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Introducing Real-Time Multiplayer Operations</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="font-display font-bold text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white leading-[1.1] mb-6"
          >
            The workspace for high-performing{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-500">
              modern squads.
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            variants={itemVariants}
            className="text-base sm:text-lg text-gray-400 max-w-2xl leading-relaxed mb-10"
          >
            TaskFlow combines drag-and-drop Kanban layouts, responsive Recharts analytics, and real-time Socket.io updates to keep your product development perfectly in sync.
          </motion.p>

          {/* Buttons */}
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center gap-4 mb-20">
            <Link
              href={isAuthenticated ? '/dashboard' : '/register'}
              className="glow-btn px-7 py-3.5 text-sm rounded-lg flex items-center space-x-2 w-full sm:w-auto justify-center"
            >
              <span>Get Started with TaskFlow</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#preview"
              className="px-6 py-3.5 text-sm text-gray-300 hover:text-white border border-white/10 hover:border-white/20 bg-white/5 rounded-lg flex items-center justify-center space-x-2 transition-all w-full sm:w-auto"
            >
              <span>View Product Mockup</span>
            </a>
          </motion.div>
        </motion.div>

        {/* Live Mockup Preview */}
        <motion.div
          id="preview"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, cubicBezier: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-5xl rounded-2xl premium-glass p-2 border border-white/5 shadow-2xl relative"
        >
          <div className="absolute top-0 left-[20%] w-[60%] h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
          <div className="absolute -inset-0 rounded-2xl bg-indigo-500/5 blur-[20px] pointer-events-none opacity-50" />
          
          <div className="bg-[#0b0d14] rounded-xl border border-white/5 overflow-hidden shadow-inner aspect-[16/9] flex flex-col">
            {/* Mock Header */}
            <div className="h-12 border-b border-white/5 px-4 flex items-center justify-between bg-[#08090e]">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500/30" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                <div className="w-3 h-3 rounded-full bg-green-500/30" />
              </div>
              <div className="px-4 py-1 rounded bg-white/5 text-[10px] text-gray-500 font-mono tracking-wider">
                https://taskflow.io/dashboard/workspace
              </div>
              <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center">
                <Clock className="w-3 h-3 text-indigo-400 animate-pulse" />
              </div>
            </div>

            {/* Mock Layout */}
            <div className="flex flex-1 overflow-hidden">
              {/* Sidebar */}
              <div className="w-40 border-r border-white/5 bg-[#08090e]/50 p-3 hidden sm:flex flex-col space-y-4">
                <div className="w-full h-6 rounded bg-white/5" />
                <div className="space-y-2">
                  <div className="w-full h-4 rounded bg-indigo-500/10 flex items-center px-2">
                    <div className="w-2 h-2 rounded bg-indigo-500 mr-2" />
                    <div className="w-12 h-2 rounded bg-indigo-400/20" />
                  </div>
                  <div className="w-full h-4 rounded bg-white/5" />
                  <div className="w-full h-4 rounded bg-white/5" />
                </div>
              </div>
              {/* Board */}
              <div className="flex-1 bg-[#0a0d15] p-5 flex flex-col space-y-4 overflow-y-auto">
                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <div className="w-24 h-4 rounded bg-white/10" />
                    <div className="w-40 h-2.5 rounded bg-white/5" />
                  </div>
                  <div className="w-20 h-8 rounded bg-indigo-500/20" />
                </div>
                
                {/* Mock columns */}
                <div className="grid grid-cols-4 gap-4 flex-1">
                  {/* Col 1 */}
                  <div className="rounded-lg bg-white/5 border border-white/5 p-3 flex flex-col space-y-3">
                    <div className="w-full h-4 rounded bg-white/10 flex justify-between items-center px-1">
                      <span className="w-12 h-2 bg-gray-500 rounded" />
                      <span className="w-3 h-3 bg-gray-500 rounded-full" />
                    </div>
                    <div className="rounded border border-white/5 bg-[#0b0f17] p-2 space-y-2 shadow-sm">
                      <div className="w-full h-3 rounded bg-white/15" />
                      <div className="w-[80%] h-2 rounded bg-white/5" />
                      <div className="flex justify-between">
                        <div className="w-8 h-3 rounded bg-red-500/10 border border-red-500/20" />
                        <div className="w-4 h-4 rounded-full bg-white/10" />
                      </div>
                    </div>
                    <div className="rounded border border-white/5 bg-[#0b0f17] p-2 space-y-2">
                      <div className="w-full h-3 rounded bg-white/15" />
                      <div className="w-[50%] h-2 rounded bg-white/5" />
                    </div>
                  </div>
                  {/* Col 2 */}
                  <div className="rounded-lg bg-white/5 border border-white/5 p-3 flex flex-col space-y-3">
                    <div className="w-full h-4 rounded bg-white/10 flex justify-between items-center px-1">
                      <span className="w-16 h-2 bg-indigo-500 rounded" />
                      <span className="w-3 h-3 bg-indigo-500 rounded-full" />
                    </div>
                    <div className="rounded border border-indigo-500/30 bg-[#0d0f17] p-2 space-y-2 shadow-md shadow-indigo-500/5">
                      <div className="w-full h-3 rounded bg-indigo-400/20" />
                      <div className="w-[90%] h-2 rounded bg-white/5" />
                      <div className="flex justify-between">
                        <div className="w-12 h-3 rounded bg-indigo-500/10 border border-indigo-500/20" />
                        <div className="w-4 h-4 rounded-full bg-indigo-500/20" />
                      </div>
                    </div>
                  </div>
                  {/* Col 3 */}
                  <div className="rounded-lg bg-white/5 border border-white/5 p-3 flex flex-col space-y-3">
                    <div className="w-full h-4 rounded bg-white/10 flex justify-between items-center px-1">
                      <span className="w-14 h-2 bg-yellow-500 rounded" />
                      <span className="w-3 h-3 bg-yellow-500 rounded-full" />
                    </div>
                  </div>
                  {/* Col 4 */}
                  <div className="rounded-lg bg-white/5 border border-white/5 p-3 flex flex-col space-y-3">
                    <div className="w-full h-4 rounded bg-white/10 flex justify-between items-center px-1">
                      <span className="w-16 h-2 bg-emerald-500 rounded" />
                      <span className="w-3 h-3 bg-emerald-500 rounded-full" />
                    </div>
                    <div className="rounded border border-white/5 bg-[#0b0f17] p-2 space-y-2 opacity-60">
                      <div className="w-full h-3 rounded bg-white/15 line-through" />
                      <div className="flex justify-between">
                        <div className="w-10 h-3 rounded bg-emerald-500/10 border border-emerald-500/20" />
                        <div className="w-4 h-4 rounded-full bg-emerald-500/20" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Feature Highlights Grid */}
      <section id="features" className="py-20 bg-[#0a0c13]/60 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-4">
              Everything you need to deliver.
            </h2>
            <p className="text-gray-400">
              TaskFlow brings standard developer workflows and premium user interfaces to task management.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="premium-card p-8 flex flex-col space-y-4 hover:translate-y-[-2px]">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="font-display font-semibold text-lg text-white">Real-Time Sync</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Utilizes Socket.io to synchronize board configurations, lists, and activity streams instantly across user browser sessions.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="premium-card p-8 flex flex-col space-y-4 hover:translate-y-[-2px]">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                <Layers className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="font-display font-semibold text-lg text-white">Kanban Workspace</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Responsive columns with customizable prioritizations, tags, due dates, and smooth drag mechanics powered by dnd-kit.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="premium-card p-8 flex flex-col space-y-4 hover:translate-y-[-2px]">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="font-display font-semibold text-lg text-white">Deep Analytics</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Visualize velocity trends, productivity percentages, and completion rates instantly via beautiful Recharts vectors.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Block */}
      <section id="security" className="py-20 max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-12">
        <div className="max-w-xl space-y-6">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full px-3 py-1 text-[10px] font-semibold tracking-wider uppercase">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Secure Sessions
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
            Security crafted for production standards.
          </h2>
          <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
            TaskFlow safeguards user data utilizing industry standard practices including secure HTTP-only cookies, password hashing with bcrypt, input validators, sanitizers, and JWT authorization structures.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="flex items-center space-x-2">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-gray-300">HttpOnly Cookies</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-gray-300">Bcrypt Password Hashing</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-gray-300">JWT Authentication</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-gray-300">Sanitized Requests</span>
            </div>
          </div>
        </div>

        <div className="w-full max-w-md p-6 bg-gradient-to-br from-[#0c0e16] to-[#0e1220] rounded-xl border border-white/5 flex flex-col space-y-4">
          <div className="flex justify-between items-center">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
              ENCRYPTED
            </span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="bg-[#07090e] p-2.5 rounded border border-white/5 font-mono text-gray-400 flex justify-between">
              <span>Token Storage:</span>
              <span className="text-gray-200">httpOnly secure cookies</span>
            </div>
            <div className="bg-[#07090e] p-2.5 rounded border border-white/5 font-mono text-gray-400 flex justify-between">
              <span>Password Status:</span>
              <span className="text-emerald-400 font-semibold">hashed via bcrypt</span>
            </div>
            <div className="bg-[#07090e] p-2.5 rounded border border-white/5 font-mono text-gray-400 flex justify-between">
              <span>CORS Policy:</span>
              <span className="text-indigo-400">Strict Credentials Access</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="py-20 text-center bg-gradient-to-b from-transparent to-[#05070a] border-t border-white/5 relative">
        <div className="absolute inset-0 bg-indigo-500/[0.02] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-6 relative space-y-6">
          <h2 className="font-display font-bold text-3xl sm:text-5xl text-white tracking-tight">
            Ready to accelerate your productivity?
          </h2>
          <p className="text-gray-400 max-w-lg mx-auto text-sm sm:text-base">
            Create an account in 10 seconds. Bring collaboration back to your squad without the bloated workspaces.
          </p>
          <div className="flex justify-center pt-4">
            <Link
              href={isAuthenticated ? '/dashboard' : '/register'}
              className="glow-btn px-8 py-4 text-sm rounded-lg flex items-center space-x-2 shadow-lg shadow-indigo-500/20"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 bg-[#05070a] border-t border-white/5 text-gray-500 text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 rounded bg-indigo-500 flex items-center justify-center">
              <CheckSquare className="w-3 h-3 text-white" />
            </div>
            <span className="font-display font-bold text-gray-300">TaskFlow</span>
          </div>
          <span>&copy; {new Date().getFullYear()} TaskFlow Inc. Built for Internship Showcases.</span>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-gray-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
