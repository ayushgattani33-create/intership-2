'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../store/useAuthStore';
import { useTasks } from '../../../hooks/useTasks';
import Sidebar from '../../../components/layout/Sidebar';
import Navbar from '../../../components/layout/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  useSensor,
  useSensors,
  PointerSensor,
  DragEndEvent,
  DragStartEvent,
  useDroppable,
  useDraggable,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import {
  Plus,
  Calendar,
  AlertTriangle,
  Tag,
  X,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  Wifi,
  Sparkles,
} from 'lucide-react';
import { formatDate } from '../../../lib/utils';
import { Task, TaskStatus, TaskPriority } from '../../../types';

export default function KanbanPage() {
  const { isAuthenticated } = useAuthStore();
  const { tasks, isLoading, patchStatus, createTask, updateTask, deleteTask } = useTasks();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const router = useRouter();

  // Active dragging card state
  const [activeId, setActiveId] = useState<string | null>(null);

  // Edit / Add modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [targetColumn, setTargetColumn] = useState<TaskStatus>('todo');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [tagsString, setTagsString] = useState('');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Auth Guard
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // Configure Sensors for Dnd-kit (enables button clicks inside draggables)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Requires dragging 8px to initiate drag, avoiding micro-jitter triggers
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const taskId = active.id as string;
    const targetStatus = over.id as TaskStatus;

    // Retrieve original task to verify if status changed
    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === targetStatus) return;

    try {
      // Fires optimistic React Query mutations
      await patchStatus({ id: taskId, status: targetStatus });
    } catch (err) {
      console.error('[Drag End Patch Error]:', err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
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
        status: targetColumn,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        tags,
      });

      // Reset
      setTitle('');
      setDescription('');
      setDueDate('');
      setTagsString('');
      setShowAddModal(false);
    } catch (err) {
      setFormError('Failed to create task');
    } finally {
      setFormLoading(false);
    }
  };

  const handleOpenEdit = (task: Task) => {
    setSelectedTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setStatus(task.status);
    setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
    setTagsString(task.tags.join(', '));
    setFormError('');
    setShowEditModal(true);
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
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

      await updateTask({
        id: selectedTask._id,
        task: {
          title,
          description,
          priority,
          status,
          dueDate: dueDate ? new Date(dueDate).toISOString() : null,
          tags,
        },
      });

      setShowEditModal(false);
      setSelectedTask(null);
    } catch (err) {
      setFormError('Failed to update task');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!selectedTask) return;
    if (!confirm('Are you sure you want to permanently delete this task?')) return;
    setFormLoading(true);
    try {
      await deleteTask(selectedTask._id);
      setShowEditModal(false);
      setSelectedTask(null);
    } catch (err) {
      alert('Failed to delete task');
    } finally {
      setFormLoading(false);
    }
  };

  // Filter tasks based on query
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.tags.some((tag) => tag.toLowerCase().includes(searchFilter.toLowerCase()));
    return matchesSearch;
  });

  const columns: { id: TaskStatus; title: string; color: string; bg: string }[] = [
    { id: 'todo', title: 'Todo', color: 'text-gray-400 border-gray-500/20', bg: 'bg-gray-500/5' },
    { id: 'in_progress', title: 'In Progress', color: 'text-indigo-400 border-indigo-500/20', bg: 'bg-indigo-500/5' },
    { id: 'review', title: 'Review', color: 'text-yellow-400 border-yellow-500/20', bg: 'bg-yellow-500/5' },
    { id: 'completed', title: 'Completed', color: 'text-emerald-400 border-emerald-500/20', bg: 'bg-emerald-500/5' },
  ];

  return (
    <div className="min-h-screen bg-[#07090e] dark:bg-[#07090e] light:bg-[#f8fafc] text-gray-100 flex font-sans overflow-hidden">
      {/* Sidebar */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Viewport container */}
      <div className="flex-1 flex flex-col md:pl-64 h-screen overflow-hidden">
        <Navbar
          setMobileOpen={setMobileOpen}
          title="Kanban Workspace"
          onSearch={(term) => setSearchFilter(term)}
        />

        {/* Board viewport wrapper */}
        <div className="flex-grow p-6 overflow-x-auto overflow-y-hidden bg-[#07090e]/30">
          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="flex space-x-5 h-full min-w-[1000px] pb-4">
              {columns.map((col) => {
                const columnTasks = filteredTasks.filter((t) => t.status === col.id);
                return (
                  <KanbanColumn
                    key={col.id}
                    id={col.id}
                    title={col.title}
                    color={col.color}
                    bg={col.bg}
                    count={columnTasks.length}
                    onAddClick={() => {
                      setTargetColumn(col.id);
                      setFormError('');
                      setShowAddModal(true);
                    }}
                  >
                    <AnimatePresence>
                      {columnTasks.map((task) => (
                        <KanbanCard
                          key={task._id}
                          task={task}
                          onCardClick={handleOpenEdit}
                        />
                      ))}
                    </AnimatePresence>
                  </KanbanColumn>
                );
              })}
            </div>
          </DndContext>
        </div>
      </div>

      {/* Task Creation Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg p-6 rounded-xl border border-white/5 bg-[#0d0f17] shadow-xl space-y-4"
            >
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                    <Plus className="w-4.5 h-4.5 text-indigo-400" />
                  </div>
                  <h3 className="font-bold text-sm text-white">Add Task to {targetColumn.replace('_', ' ').toUpperCase()}</h3>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 hover:bg-white/5 rounded-lg text-gray-500 hover:text-white"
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

              <form onSubmit={handleCreateTask} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="e.g. Code auth controllers"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Add a detailed description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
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
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Tags (Comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. UI, core, frontend"
                    value={tagsString}
                    onChange={(e) => setTagsString(e.target.value)}
                    className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none text-gray-300"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white"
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

      {/* Task Editing / Details Modal */}
      <AnimatePresence>
        {showEditModal && selectedTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg p-6 rounded-xl border border-white/5 bg-[#0d0f17] shadow-xl space-y-4"
            >
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                    <Edit2 className="w-4.5 h-4.5 text-indigo-400" />
                  </div>
                  <h3 className="font-bold text-sm text-white">Task Details & Configurations</h3>
                </div>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedTask(null);
                  }}
                  className="p-1 hover:bg-white/5 rounded-lg text-gray-500 hover:text-white"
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

              <form onSubmit={handleUpdateTask} className="space-y-4">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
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
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none resize-none"
                  />
                </div>

                {/* Dropdowns */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Progress Status
                    </label>
                    <select
                      value={status}
                      onChange={(e: any) => setStatus(e.target.value)}
                      className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-2.5 py-2 text-xs focus:outline-none text-gray-300"
                    >
                      <option value="todo">Todo</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Priority Level
                    </label>
                    <select
                      value={priority}
                      onChange={(e: any) => setPriority(e.target.value)}
                      className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-2.5 py-2 text-xs focus:outline-none text-gray-300"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-2.5 py-2 text-xs focus:outline-none text-gray-300"
                    />
                  </div>
                </div>

                {/* Tags */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Tags (Comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. database, Schema"
                    value={tagsString}
                    onChange={(e) => setTagsString(e.target.value)}
                    className="w-full bg-[#07090e] border border-white/5 focus:border-indigo-500/50 rounded-lg px-3 py-2 text-xs focus:outline-none text-gray-300"
                  />
                </div>

                {/* Modal footer controls */}
                <div className="flex justify-between items-center pt-2">
                  <button
                    type="button"
                    onClick={handleDeleteTask}
                    className="px-3.5 py-2 text-xs font-semibold bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-white rounded-lg text-red-400 flex items-center space-x-1.5 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Task</span>
                  </button>

                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowEditModal(false);
                        setSelectedTask(null);
                      }}
                      className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={formLoading}
                      className="glow-btn px-5 py-2 text-xs font-semibold rounded-lg disabled:opacity-50"
                    >
                      {formLoading ? 'Updating...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// KANBAN COLUMN COMPONENT
// ==========================================
interface ColumnProps {
  id: TaskStatus;
  title: string;
  color: string;
  bg: string;
  count: number;
  onAddClick: () => void;
  children: React.ReactNode;
}

function KanbanColumn({ id, title, color, bg, count, onAddClick, children }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`w-80 rounded-xl border p-4 flex flex-col h-full transition-colors font-sans flex-shrink-0 ${
        isOver
          ? 'border-indigo-500 bg-indigo-500/[0.04] scale-[0.99] shadow-inner'
          : 'border-white/5 bg-[#0a0c13]/40 light:bg-slate-50 light:border-black/5'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center space-x-2.5">
          <div className={`w-1.5 h-1.5 rounded-full ${id === 'completed' ? 'bg-emerald-400' : id === 'in_progress' ? 'bg-indigo-400' : id === 'review' ? 'bg-yellow-400' : 'bg-gray-500'}`} />
          <h3 className="text-xs font-bold text-gray-200 light:text-slate-800 uppercase tracking-wider">{title}</h3>
          <span className="text-[10px] font-mono font-bold text-gray-500 bg-white/5 px-2 py-0.5 rounded">
            {count}
          </span>
        </div>
        <button
          onClick={onAddClick}
          className="p-1 hover:bg-white/5 rounded text-gray-500 hover:text-white transition-colors"
          title={`Add task to ${title}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Column Cards Dropzone Area */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 min-h-[300px]">
        {children}
        {count === 0 && (
          <div className="h-32 border border-dashed border-white/5 light:border-black/5 rounded-lg flex flex-col items-center justify-center text-center p-4 space-y-1 opacity-40">
            <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Empty list</span>
            <span className="text-[9px] text-gray-600">Drag items or tap + to add</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// KANBAN CARD COMPONENT (DRAG TRIGGER)
// ==========================================
interface CardProps {
  task: Task;
  onCardClick: (task: Task) => void;
}

function KanbanCard({ task, onCardClick }: CardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task._id,
  });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
        zIndex: 50,
      }
    : undefined;

  const priorityColors = {
    high: 'bg-red-500/10 text-red-400 border-red-500/10',
    medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/10',
    low: 'bg-blue-500/10 text-blue-400 border-blue-500/10',
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layoutId={task._id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: 'spring', damping: 25, stiffness: 250 }}
      className={`p-4 rounded-xl border bg-[#0d0f17] border-white/5 shadow-premium cursor-grab select-none group transition-all duration-150 ${
        isDragging
          ? 'opacity-30 border-indigo-500/50 cursor-grabbing'
          : 'hover:border-indigo-500/30 hover:bg-[#121420]'
      }`}
    >
      {/* Draggable Handle */}
      <div {...attributes} {...listeners} className="space-y-3">
        <div className="flex justify-between items-start gap-2">
          {/* Priority Adornment */}
          <span className={`text-[8px] uppercase tracking-widest font-mono font-bold px-2 py-0.5 rounded border ${priorityColors[task.priority]}`}>
            {task.priority}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation(); // Avoid drag triggers
              onCardClick(task);
            }}
            className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-white rounded hover:bg-white/5 transition-all flex-shrink-0"
            title="Edit details"
          >
            <Edit2 className="w-3 h-3" />
          </button>
        </div>

        {/* Title */}
        <h4 className="text-xs font-bold text-gray-200 group-hover:text-white leading-normal tracking-wide">
          {task.title}
        </h4>

        {/* Description excerpt */}
        {task.description && (
          <p className="text-[10px] text-gray-500 group-hover:text-gray-400 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Footer info: tags & due dates */}
        {(task.tags.length > 0 || task.dueDate) && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/[0.04]">
            {/* Tags */}
            <div className="flex flex-wrap gap-1">
              {task.tags.slice(0, 2).map((tag, idx) => (
                <span
                  key={tag + idx}
                  className="inline-flex items-center text-[8px] bg-white/5 text-gray-400 px-1.5 py-0.5 rounded font-medium"
                >
                  <Tag className="w-2.5 h-2.5 mr-1 text-gray-500" />
                  {tag}
                </span>
              ))}
            </div>

            {/* Due date */}
            {task.dueDate && (
              <span className="inline-flex items-center text-[8px] text-gray-500 font-semibold font-mono">
                <Calendar className="w-2.5 h-2.5 mr-1 text-gray-600" />
                {formatDate(task.dueDate)}
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
