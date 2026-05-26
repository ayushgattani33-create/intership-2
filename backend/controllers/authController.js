const User = require('../models/User');
const generateToken = require('../utils/token');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Helper to seed initial high-fidelity tasks for the mock sandbox user
const seedMockTasks = (userId) => {
  const now = new Date();
  
  // Clear any existing mock tasks for safety
  global.mockTasks = global.mockTasks.filter(t => t.userId.toString() !== userId.toString());
  
  const sampleTasks = [
    {
      _id: new mongoose.Types.ObjectId().toString(),
      title: 'Design platform typography and HSL themes',
      description: 'Establish Outfits and Inter fonts as display defaults. Set up elegant HSL color properties for borders, cards, and hover states.',
      status: 'completed',
      priority: 'high',
      dueDate: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
      tags: ['UI', 'theme', 'aesthetics'],
      completed: true,
      userId: userId.toString(),
      createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      _id: new mongoose.Types.ObjectId().toString(),
      title: 'Configure JWT authentication cookies',
      description: 'Implement token signing using secure, HttpOnly, and strict SameSite cookies. Safeguard user routes using authMiddleware checks.',
      status: 'completed',
      priority: 'high',
      dueDate: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
      tags: ['backend', 'auth', 'security'],
      completed: true,
      userId: userId.toString(),
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
    },
    {
      _id: new mongoose.Types.ObjectId().toString(),
      title: 'Optimize Socket.io layout drag triggers',
      description: 'Bind pointer sensors with activation distance thresholds to prevent jitter. Connect mutations to React Query cache invalidators.',
      status: 'in_progress',
      priority: 'medium',
      dueDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(), // In 2 days
      tags: ['sockets', 'core', 'dnd'],
      completed: false,
      userId: userId.toString(),
      createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      _id: new mongoose.Types.ObjectId().toString(),
      title: 'Test multi-session real-time latency states',
      description: 'Spin up two separate private browser instances. Drag cards in Window A and verify instantaneous fluid transitions in Window B.',
      status: 'review',
      priority: 'medium',
      dueDate: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString(), // In 4 days
      tags: ['QA', 'sync', 'sockets'],
      completed: false,
      userId: userId.toString(),
      createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      _id: new mongoose.Types.ObjectId().toString(),
      title: 'Deploy production build bundles to Vercel',
      description: 'Optimize Next.js server actions, clean out unutilized PostCSS imports, and configure static route caching definitions.',
      status: 'todo',
      priority: 'low',
      dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(), // In 1 week
      tags: ['deploy', 'ops', 'vercel'],
      completed: false,
      userId: userId.toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  global.mockTasks.push(...sampleTasks);
  console.log(`\x1b[32m[TaskFlow Seeder]: Seeded ${sampleTasks.length} demonstration tasks for sandbox user: ${userId}\x1b[0m`);
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // ----------------------------------------------------
    // IN-MEMORY FALLBACK GATEWAY
    // ----------------------------------------------------
    if (global.useMockDatabase) {
      const emailExists = global.mockUsers.some((u) => u.email === email.toLowerCase());
      if (emailExists) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      // Hash password using actual bcrypt
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const avatarInitials = encodeURIComponent(name.charAt(0).toUpperCase());
      const avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${avatarInitials}&backgroundColor=4f46e5,6366f1`;

      const newUser = {
        _id: new mongoose.Types.ObjectId().toString(),
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        avatar,
        createdAt: new Date().toISOString(),
      };

      global.mockUsers.push(newUser);
      
      // Seed pre-loaded analytics sandbox tasks instantly!
      seedMockTasks(newUser._id);
      
      // Set secure JWT cookie
      generateToken(res, newUser._id);

      return res.status(201).json({
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.avatar,
      });
    }

    // Standard MongoDB path
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const avatarInitials = encodeURIComponent(name.charAt(0).toUpperCase());
    const avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${avatarInitials}&backgroundColor=4f46e5,6366f1`;

    const user = await User.create({
      name,
      email,
      password,
      avatar,
    });

    if (user) {
      generateToken(res, user._id);

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      });
    } else {
      res.status(400).json({ message: 'Invalid user registration parameters' });
    }
  } catch (error) {
    console.error(`[Register Controller Error]: ${error.message}`);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // ----------------------------------------------------
    // IN-MEMORY FALLBACK GATEWAY
    // ----------------------------------------------------
    if (global.useMockDatabase) {
      const user = global.mockUsers.find((u) => u.email === email.toLowerCase());
      if (user && (await bcrypt.compare(password, user.password))) {
        // Hydrate demo tasks on login just in case they were cleared
        seedMockTasks(user._id);
        
        generateToken(res, user._id);
        return res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
        });
      } else {
        return res.status(401).json({ message: 'Invalid email or password' });
      }
    }

    // Standard MongoDB path
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password)) ) {
      generateToken(res, user._id);
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error(`[Login Controller Error]: ${error.message}`);
    res.status(500).json({ message: 'Server error during authentication' });
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  });
  res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = async (req, res) => {
  if (req.user) {
    res.json(req.user);
  } else {
    res.status(404).json({ message: 'Active profile not found' });
  }
};

// @desc    Forgot Password Mock
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email address is required' });
  }

  try {
    // ----------------------------------------------------
    // IN-MEMORY FALLBACK GATEWAY
    // ----------------------------------------------------
    if (global.useMockDatabase) {
      const user = global.mockUsers.find((u) => u.email === email.toLowerCase());
      if (!user) {
        return res.status(200).json({
          message: 'If that email exists, a password reset link has been dispatched.',
        });
      }
      
      console.log(`\n\x1b[35m[MOCK FORGOT PASSWORD]: Password reset email requested for ${email}\x1b[0m`);
      console.log(`\x1b[35m[MOCK RESET URL]: http://localhost:3000/reset-password?token=mock_jwt_reset_${user._id}\x1b[0m\n`);

      return res.status(200).json({
        message: 'If that email exists, a password reset link has been dispatched.',
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(200).json({
        message: 'If that email exists, a password reset link has been dispatched.',
      });
    }

    console.log(`\n\x1b[35m[MOCK FORGOT PASSWORD]: Password reset email requested for ${email}\x1b[0m`);
    console.log(`\x1b[35m[MOCK RESET URL]: http://localhost:3000/reset-password?token=mock_jwt_reset_${user._id}\x1b[0m\n`);

    res.status(200).json({
      message: 'If that email exists, a password reset link has been dispatched.',
    });
  } catch (error) {
    console.error(`[Forgot Password Error]: ${error.message}`);
    res.status(500).json({ message: 'Server error during password reset process' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  forgotPassword,
};
