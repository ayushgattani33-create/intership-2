'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/useAuthStore';
import { useTasks } from '../../hooks/useTasks';
import Sidebar from '../../components/layout/Sidebar';
import Navbar from '../../components/layout/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Calendar,
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Activity,
  FolderKanban,
  ArrowUpRight,
  Sparkles,
  Tag,
  X,
  FileText,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { formatDate } from '../../lib/utils';

export default function DashboardPage() {
  const { isAuthenticated } = useAuthStore();
  const { tasks, isLoading, statistics, createTask } = useTasks();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [chartMounted, setChartMounted] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const router = useRouter();

  // Form states for creating a task
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [status, setStatus] = useState<'todo' | 'in_progress' | 'review' | 'completed'>('todo');
  const [dueDate, setDueDate] = useState('');
  const [tagsString, setTagsString] = useState('');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Hydrate chart mounting to prevent SSR issues with Recharts
  useEffect(() => {
    setChartMounted(true);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Task title is required');
      return;
    }
    setFormLoading(true);
    setFormError('');
    try {
      const tags = tagsString
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      await createTask({
        title,
        description,
        priority,
        status,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        tags,
      });

      // Reset
      setTitle('');
      setDescription('');
      setPriority('medium');
      setStatus('todo');
      setDueDate('');
      setTagsString('');
      setShowAddModal(false);
    } catch (err: any) {
      setFormError('Failed to create task');
    } finally {
      setFormLoading(false);
    }
  };

  // Compile weekly completed counts for Recharts dynamically
  const chartData = (() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Default mock data curves if user has no tasks yet to present a WOW factor
    if (tasks.length === 0) {
      return [
        { day: 'Mon', completed: 2, created: 4 },
        { day: 'Tue', completed: 3, created: 5 },
        { day: 'Wed', completed: 5, created: 7 },
        { day: 'Thu', completed: 4, created: 6 },
        { day: 'Fri', completed: 8, created: 10 },
        { day: 'Sat', completed: 7, created: 8 },
        { day: 'Sun', completed: 9, created: 9 },
      ];
    }

    // Map actual creations and completions by day of week
    const counts = days.map((day) => ({ day, completed: 0, created: 0 }));

    tasks.forEach((task) => {
      const createdDate = new Date(task.createdAt);
      const createdDay = days[createdDate.getDay()];
      const createdIndex = counts.findIndex((c) => c.day === createdDay);
      if (createdIndex !== -1) {
        counts[createdIndex].created += 1;
      }

      if (task.completed || task.status === 'completed') {
        const completedDate = new Date(task.updatedAt);
        const completedDay = days[completedDate.getDay()];
        const completedIndex = counts.findIndex((c) => c.day === completedDay);
        if (completedIndex !== -1) {
          counts[completedIndex].completed += 1;
        }
      }
    });

    return counts;
  })();

  // Filter tasks based on global search in navbar
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.tags.some((tag) => tag.toLowerCase().includes(searchFilter.toLowerCase()));
    return matchesSearch;
  });

  // Calculate upcoming deadlines (next 3 incomplete tasks closest to due dates)
  const upcomingDeadlines = tasks
    .filter((t) => t.status !== 'completed' && t.dueDate)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 3);

  // Mock a dynamic activity feed log based on current tasks
  const activityLogs = tasks
    .slice(0, 4)
    .map((task, idx) => {
      const actions = [
        `created task "${task.title}"`,
        `moved "${task.title}" to ${task.status.replace('_', ' ')}`,
        `assigned due date for "${task.title}"`,
      ];
      return {
        id: task._id + idx,
        details: actions[idx % actions.length],
        timestamp: task.updatedAt,
      };
    });

  return (
    <div className="min-h-screen bg-[#07090e] dark:bg-[#07090e] light:bg-[#f8fafc] text-gray-100 flex font-sans overflow-hidden">
      {/* Sidebar */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main content viewport */}
      <div className="flex-1 flex flex-col md:pl-64 overflow-y-auto h-screen relative">
        <Navbar
          setMobileOpen={setMobileOpen}
          title="Overview Analytics"
          onSearch={(term) => setSearchFilter(term)}
        />

        <main className="flex-grow p-6 space-y-6 max-w-7xl mx-auto w-full pb-16">
          {/* Welcome Alert banner */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl premium-glass p-5 border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-indigo-950/20 to-transparent relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
            <div className="space-y-1 text-center sm:text-left z-10">
              <h2 className="text-sm font-bold text-white flex items-center justify-center sm:justify-start">
                <Sparkles className="w-4 h-4 text-indigo-400 mr-2 animate-spin-slow" />
                <span>Interactive Showroom Dashboard</span>
              </h2>
              <p className="text-xs text-gray-400">
                Welcome to TaskFlow! Open another browser tab to experience live Socket.io sync!
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="glow-btn px-4 py-2 text-xs flex items-center space-x-1.5 rounded-lg z-10 font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Task</span>
            </button>
          </motion.div>

          {/* Quick Statistics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stat 1 */}
            <div className="premium-card p-5 flex items-center justify-between relative overflow-hidden bg-[#0d0f17]/50 light:bg-white">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-500 light:text-slate-400 uppercase tracking-widest">Total tasks</p>
                <p className="text-2xl font-bold font-display text-white light:text-slate-800">{statistics.total}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                <FolderKanban className="w-4.5 h-4.5 text-indigo-400" />
              </div>
            </div>

            {/* Stat 2 */}
            <div className="premium-card p-5 flex items-center justify-between bg-[#0d0f17]/50 light:bg-white">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-500 light:text-slate-400 uppercase tracking-widest">Completed</p>
                <p className="text-2xl font-bold font-display text-emerald-400">{statistics.completed}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />
              </div>
            </div>

            {/* Stat 3 */}
            <div className="premium-card p-5 flex items-center justify-between bg-[#0d0f17]/50 light:bg-white">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-500 light:text-slate-400 uppercase tracking-widest">Pending</p>
                <p className="text-2xl font-bold font-display text-yellow-400">{statistics.pending}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20">
                <Clock className="w-4.5 h-4.5 text-yellow-400" />
              </div>
            </div>

            {/* Stat 4 */}
            <div className="premium-card p-5 flex items-center justify-between bg-[#0d0f17]/50 light:bg-white">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-500 light:text-slate-400 uppercase tracking-widest">Productivity</p>
                <p className="text-2xl font-bold font-display text-indigo-400">{statistics.productivity}%</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                <TrendingUp className="w-4.5 h-4.5 text-indigo-400" />
              </div>
            </div>
          </div>

          {/* Productivity Analytics chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="premium-card p-6 lg:col-span-2 flex flex-col space-y-4 bg-[#0d0f17]/30 light:bg-white">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-xs font-bold text-white light:text-slate-800 uppercase tracking-wider">Productivity Analytics</h3>
                  <p className="text-[10px] text-gray-500 light:text-slate-400">Completion vs Creation rate over the current week</p>
                </div>
                <div className="flex items-center space-x-3 text-[10px] font-semibold text-gray-400">
                  <div className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-[#5f5cff] mr-1.5" />
                    <span>Created</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-[#10b981] mr-1.5" />
                    <span>Completed</span>
                  </div>
                </div>
              </div>

              {/* Vector graph */}
              <div className="h-64 w-full">
                {chartMounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#5f5cff" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#5f5cff" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis
                        dataKey="day"
                        stroke="#6b7280"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#6b7280"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: '#0d0f17',
                          border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: '8px',
                          color: '#f3f4f6',
                          fontSize: '11px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="created"
                        stroke="#5f5cff"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorCreated)"
                      />
                      <Area
                        type="monotone"
                        dataKey="completed"
                        stroke="#10b981"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorCompleted)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full bg-[#07090e]/50 rounded animate-pulse" />
                )}
              </div>
            </div>

            {/* Upcoming Deadlines */}
            <div className="premium-card p-6 flex flex-col space-y-4 bg-[#0d0f17]/30 light:bg-white justify-between">
              <div>
                <h3 className="text-xs font-bold text-white light:text-slate-800 uppercase tracking-wider mb-3">Upcoming Deadlines</h3>
                <div className="space-y-3">
                  {upcomingDeadlines.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center space-y-2">
                      <Calendar className="w-8 h-8 text-gray-600" />
                      <p className="text-xs text-gray-500 font-semibold">No pending deadlines</p>
                    </div>
                  ) : (
                    upcomingDeadlines.map((task) => (
                      <div
                        key={task._id}
                        onClick={() => router.push('/dashboard/kanban')}
                        className="p-3 bg-[#0d0f17] light:bg-slate-50 border border-white/5 light:border-black/5 hover:border-indigo-500/30 rounded-lg flex items-center justify-between cursor-pointer transition-all"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-gray-200 light:text-slate-800 max-w-[130px] truncate">{task.title}</p>
                          <span className="inline-flex text-[9px] bg-red-500/10 text-red-400 px-2 py-0.5 rounded font-mono font-bold">
                            {formatDate(task.dueDate)}
                          </span>
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-gray-500" />
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Real-time sync alert */}
              <div className="p-3 bg-indigo-500/5 rounded-lg border border-indigo-500/10 flex items-center space-x-2 text-[10px] text-indigo-400">
                <Activity className="w-4 h-4 text-indigo-400 animate-pulse flex-shrink-0" />
                <span>Socket.io event broadcaster active.</span>
              </div>
            </div>
          </div>

          {/* Bottom Grid: Recent Activity vs Quick List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <div className="premium-card p-6 space-y-4 bg-[#0d0f17]/30 light:bg-white">
              <h3 className="text-xs font-bold text-white light:text-slate-800 uppercase tracking-wider">Workspace Activity Log</h3>
              <div className="relative pl-4 space-y-5 border-l border-white/5">
                {activityLogs.length === 0 ? (
                  <div className="py-6 text-xs text-gray-500 font-semibold text-center pl-0">
                    No recent workspace activities
                  </div>
                ) : (
                  activityLogs.map((log) => (
                    <div key={log.id} className="relative text-xs">
                      {/* Timeline dot */}
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 absolute -left-[21.5px] top-0.5 border-2 border-[#07090e]" />
                      <div className="space-y-1 pl-1">
                        <p className="text-gray-300 light:text-slate-700">
                          You <span className="font-semibold text-gray-100 light:text-slate-900">{log.details}</span>
                        </p>
                        <p className="text-[10px] text-gray-500 font-mono">{formatDate(log.timestamp)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Task overview list */}
            <div className="premium-card p-6 space-y-4 bg-[#0d0f17]/30 light:bg-white">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-white light:text-slate-800 uppercase tracking-wider">Quick Task List</h3>
                <span className="text-[10px] font-bold text-gray-500 bg-white/5 px-2 py-0.5 rounded">
                  {filteredTasks.length} shown
                </span>
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {filteredTasks.length === 0 ? (
                  <div className="py-12 text-center text-xs text-gray-500 font-semibold flex flex-col items-center justify-center space-y-2">
                    <FileText className="w-8 h-8 text-gray-600" />
                    <span>No tasks found. Create one to begin.</span>
                  </div>
                ) : (
                  filteredTasks.map((t) => (
                    <div
                      key={t._id}
                      onClick={() => router.push('/dashboard/kanban')}
                      className="p-3 bg-[#0d0f17]/50 light:bg-slate-50 border border-white/5 light:border-black/5 rounded-lg flex items-center justify-between hover:border-white/10 cursor-pointer"
                    >
                      <div className="flex items-center space-x-3 max-w-[80%]">
                        <div
                          className={`w-2 h-2 rounded-full flex-shrink-0 ${
                            t.status === 'completed'
                              ? 'bg-emerald-400'
                              : t.status === 'in_progress'
                              ? 'bg-indigo-400'
                              : t.status === 'review'
                              ? 'bg-yellow-400'
                              : 'bg-gray-500'
                          }`}
                        />
                        <span className="text-xs font-semibold text-gray-300 light:text-slate-700 truncate">
                          {t.title}
                        </span>
                      </div>
                      <span
                        className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded font-mono ${
                          t.priority === 'high'
                            ? 'bg-red-500/10 text-red-400'
                            : t.priority === 'medium'
                            ? 'bg-yellow-500/10 text-yellow-400'
                            : 'bg-blue-500/10 text-blue-400'
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Task Creation Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg p-6 rounded-xl border border-white/5 bg-[#0d0f17] shadow-xl space-y-4"
            >
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                    <Plus className="w-4.5 h-4.5 text-indigo-400" />
                  </div>
                  <h3 className="font-bold text-sm text-white">Create New Workspace Task</h3>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 hover:bg-white/5 rounded-lg text-gray-500 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 text-xs text-red-400 flex items-center space-x-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleAddTask} className="space-y-4">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="e.g. Design user database Schema"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter task descriptions..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none resize-none"
                  />
                </div>

                {/* Grid selectors */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Status */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Initial Status
                    </label>
                    <select
                      value={status}
                      onChange={(e: any) => setStatus(e.target.value)}
                      className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none text-gray-300"
                    >
                      <option value="todo">Todo</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  {/* Priority */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Priority Level
                    </label>
                    <select
                      value={priority}
                      onChange={(e: any) => setPriority(e.target.value)}
                      className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none text-gray-300"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>
                </div>

                {/* Due Date & Tags */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Due Date */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none text-gray-300"
                    />
                  </div>

                  {/* Tags */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Tags (Comma separated)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. backend, API, core"
                      value={tagsString}
                      onChange={(e) => setTagsString(e.target.value)}
                      className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none text-gray-300"
                    />
                  </div>
                </div>

                {/* Footer buttons */}
                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="glow-btn px-5 py-2 text-xs font-semibold rounded-lg disabled:opacity-50"
                  >
                    {formLoading ? 'Creating...' : 'Create Task'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
