const Task = require('../models/Task');
const { getIO } = require('../sockets/socketHandler');
const mongoose = require('mongoose');

// Helper to broadcast socket updates to current user's room
const broadcastToUser = (userId, eventName, payload) => {
  try {
    const io = getIO();
    if (io) {
      io.to(userId.toString()).emit(eventName, payload);
    }
  } catch (error) {
    console.error(`[Socket Broadcast Error]: ${error.message}`);
  }
};

// @desc    Get user tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    // ----------------------------------------------------
    // IN-MEMORY FALLBACK GATEWAY
    // ----------------------------------------------------
    if (global.useMockDatabase) {
      const userTasks = global.mockTasks
        .filter((t) => t.userId.toString() === req.user._id.toString())
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return res.json(userTasks);
    }

    const tasks = await Task.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    console.error(`[GetTasks Controller Error]: ${error.message}`);
    res.status(500).json({ message: 'Server error retrieving tasks' });
  }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  const { title, description, status, priority, dueDate, tags } = req.body;

  try {
    // ----------------------------------------------------
    // IN-MEMORY FALLBACK GATEWAY
    // ----------------------------------------------------
    if (global.useMockDatabase) {
      const task = {
        _id: new mongoose.Types.ObjectId().toString(),
        title,
        description: description || '',
        status: status || 'todo',
        priority: priority || 'medium',
        dueDate: dueDate || null,
        tags: tags || [],
        completed: status === 'completed',
        userId: req.user._id.toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      global.mockTasks.push(task);

      // Broadcast Task Creation
      broadcastToUser(req.user._id, 'task:created', task);

      return res.status(201).json(task);
    }

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      tags,
      userId: req.user._id,
    });

    // Broadcast Task Creation
    broadcastToUser(req.user._id, 'task:created', task);

    res.status(201).json(task);
  } catch (error) {
    console.error(`[CreateTask Controller Error]: ${error.message}`);
    res.status(500).json({ message: 'Server error creating task' });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, status, priority, dueDate, tags } = req.body;

  try {
    // ----------------------------------------------------
    // IN-MEMORY FALLBACK GATEWAY
    // ----------------------------------------------------
    if (global.useMockDatabase) {
      const taskIdx = global.mockTasks.findIndex(
        (t) => t._id === id && t.userId.toString() === req.user._id.toString()
      );

      if (taskIdx === -1) {
        return res.status(404).json({ message: 'Task not found or access unauthorized' });
      }

      const task = global.mockTasks[taskIdx];
      const updatedTask = {
        ...task,
        title: title !== undefined ? title : task.title,
        description: description !== undefined ? description : task.description,
        status: status !== undefined ? status : task.status,
        priority: priority !== undefined ? priority : task.priority,
        dueDate: dueDate !== undefined ? dueDate : task.dueDate,
        tags: tags !== undefined ? tags : task.tags,
        completed: (status !== undefined ? status : task.status) === 'completed',
        updatedAt: new Date().toISOString(),
      };

      global.mockTasks[taskIdx] = updatedTask;

      // Broadcast Task Update
      broadcastToUser(req.user._id, 'task:updated', updatedTask);

      return res.json(updatedTask);
    }

    let task = await Task.findOne({ _id: id, userId: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found or access unauthorized' });
    }

    task.title = title !== undefined ? title : task.title;
    task.description = description !== undefined ? description : task.description;
    task.status = status !== undefined ? status : task.status;
    task.priority = priority !== undefined ? priority : task.priority;
    task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;
    task.tags = tags !== undefined ? tags : task.tags;

    const updatedTask = await task.save();

    // Broadcast Task Update
    broadcastToUser(req.user._id, 'task:updated', updatedTask);

    res.json(updatedTask);
  } catch (error) {
    console.error(`[UpdateTask Controller Error]: ${error.message}`);
    res.status(500).json({ message: 'Server error updating task' });
  }
};

// @desc    Patch task status (Dnd trigger)
// @route   PATCH /api/tasks/:id/status
// @access  Private
const updateTaskStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Status property is required' });
  }

  try {
    // ----------------------------------------------------
    // IN-MEMORY FALLBACK GATEWAY
    // ----------------------------------------------------
    if (global.useMockDatabase) {
      const taskIdx = global.mockTasks.findIndex(
        (t) => t._id === id && t.userId.toString() === req.user._id.toString()
      );

      if (taskIdx === -1) {
        return res.status(404).json({ message: 'Task not found or access unauthorized' });
      }

      const task = global.mockTasks[taskIdx];
      const updatedTask = {
        ...task,
        status,
        completed: status === 'completed',
        updatedAt: new Date().toISOString(),
      };

      global.mockTasks[taskIdx] = updatedTask;

      // Broadcast Status Update
      broadcastToUser(req.user._id, 'task:updated', updatedTask);

      return res.json(updatedTask);
    }

    let task = await Task.findOne({ _id: id, userId: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found or access unauthorized' });
    }

    task.status = status;
    const updatedTask = await task.save();

    // Broadcast Status Update
    broadcastToUser(req.user._id, 'task:updated', updatedTask);

    res.json(updatedTask);
  } catch (error) {
    console.error(`[PatchStatus Controller Error]: ${error.message}`);
    res.status(500).json({ message: 'Server error changing task status' });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  const { id } = req.params;

  try {
    // ----------------------------------------------------
    // IN-MEMORY FALLBACK GATEWAY
    // ----------------------------------------------------
    if (global.useMockDatabase) {
      const taskIdx = global.mockTasks.findIndex(
        (t) => t._id === id && t.userId.toString() === req.user._id.toString()
      );

      if (taskIdx === -1) {
        return res.status(404).json({ message: 'Task not found or access unauthorized' });
      }

      global.mockTasks.splice(taskIdx, 1);

      // Broadcast Task Deletion
      broadcastToUser(req.user._id, 'task:deleted', { _id: id });

      return res.json({ message: 'Task removed successfully' });
    }

    const task = await Task.findOne({ _id: id, userId: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found or access unauthorized' });
    }

    await task.deleteOne();

    // Broadcast Task Deletion
    broadcastToUser(req.user._id, 'task:deleted', { _id: id });

    res.json({ message: 'Task removed successfully' });
  } catch (error) {
    console.error(`[DeleteTask Controller Error]: ${error.message}`);
    res.status(500).json({ message: 'Server error deleting task' });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
