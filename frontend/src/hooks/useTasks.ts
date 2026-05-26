import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/axios';
import { Task, TaskStatus, TaskPriority, TaskStatistics } from '../types';

// API Fetch calls
const fetchTasks = async (): Promise<Task[]> => {
  const response = await api.get<Task[]>('/tasks');
  return response.data;
};

const createTaskAPI = async (task: Partial<Task>): Promise<Task> => {
  const response = await api.post<Task>('/tasks', task);
  return response.data;
};

const updateTaskAPI = async ({ id, task }: { id: string; task: Partial<Task> }): Promise<Task> => {
  const response = await api.put<Task>(`/tasks/${id}`, task);
  return response.data;
};

const patchTaskStatusAPI = async ({ id, status }: { id: string; status: TaskStatus }): Promise<Task> => {
  const response = await api.patch<Task>(`/tasks/${id}/status`, { status });
  return response.data;
};

const deleteTaskAPI = async (id: string): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(`/tasks/${id}`);
  return response.data;
};

export const useTasks = () => {
  const queryClient = useQueryClient();

  // 1. Fetch query
  const { data: tasks = [], isLoading, error } = useQuery<Task[]>({
    queryKey: ['tasks'],
    queryFn: fetchTasks,
  });

  // 2. Create mutation
  const createTaskMutation = useMutation({
    mutationFn: createTaskAPI,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // 3. Update mutation
  const updateTaskMutation = useMutation({
    mutationFn: updateTaskAPI,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // 4. Status Patch mutation (Dnd Trigger)
  const patchStatusMutation = useMutation({
    mutationFn: patchTaskStatusAPI,
    // Optimistic UI Updates for seamless Kanban dragging!
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const previousTasks = queryClient.getQueryData<Task[]>(['tasks']);

      if (previousTasks) {
        queryClient.setQueryData<Task[]>(
          ['tasks'],
          previousTasks.map((t) => (t._id === id ? { ...t, status } : t))
        );
      }

      return { previousTasks };
    },
    onError: (err, variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(['tasks'], context.previousTasks);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // 5. Delete mutation
  const deleteTaskMutation = useMutation({
    mutationFn: deleteTaskAPI,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // 6. Dynamic statistics computer
  const statistics: TaskStatistics = (() => {
    const total = tasks.length;
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const review = tasks.filter((t) => t.status === 'review').length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = total - completed;
    const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, todo, inProgress, review, completed, pending, productivity };
  })();

  return {
    tasks,
    isLoading,
    error,
    statistics,
    createTask: createTaskMutation.mutateAsync,
    isCreating: createTaskMutation.isPending,
    updateTask: updateTaskMutation.mutateAsync,
    isUpdating: updateTaskMutation.isPending,
    patchStatus: patchStatusMutation.mutateAsync,
    deleteTask: deleteTaskMutation.mutateAsync,
    isDeleting: deleteTaskMutation.isPending,
  };
};
