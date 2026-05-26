import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../store/useAuthStore';
import { Task } from '../types';

export const useSocket = () => {
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Connect only if authenticated and window is loaded
    if (!isAuthenticated || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
    
    // Initialize socket connection
    const socket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('[Socket.io Connected to Server]');
      // Join isolated user room
      socket.emit('join', user._id);
    });

    // 1. Real-time Creation Listener
    socket.on('task:created', (newTask: Task) => {
      console.log('[Socket.io task:created received]:', newTask);
      // Optimistically push to local query cache
      queryClient.setQueryData<Task[]>(['tasks'], (oldTasks = []) => {
        // Prevent double insertion
        if (oldTasks.some((t) => t._id === newTask._id)) return oldTasks;
        return [newTask, ...oldTasks];
      });
    });

    // 2. Real-time Update Listener
    socket.on('task:updated', (updatedTask: Task) => {
      console.log('[Socket.io task:updated received]:', updatedTask);
      queryClient.setQueryData<Task[]>(['tasks'], (oldTasks = []) => {
        return oldTasks.map((t) => (t._id === updatedTask._id ? updatedTask : t));
      });
    });

    // 3. Real-time Deletion Listener
    socket.on('task:deleted', ({ _id }: { _id: string }) => {
      console.log('[Socket.io task:deleted received]:', _id);
      queryClient.setQueryData<Task[]>(['tasks'], (oldTasks = []) => {
        return oldTasks.filter((t) => t._id !== _id);
      });
    });

    socket.on('disconnect', () => {
      console.log('[Socket.io Client Disconnected]');
    });

    return () => {
      if (socket) {
        socket.emit('leave', user._id);
        socket.disconnect();
        socketRef.current = null;
      }
    };
  }, [isAuthenticated, user, queryClient]);

  return socketRef.current;
};
