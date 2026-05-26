const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Global mock datasets for zero-config demonstration fallback!
global.useMockDatabase = false;
global.mockUsers = [];
global.mockTasks = [];

// Pre-register a default demo user for instant login testing out-of-the-box!
const seedDemoUser = async () => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    const demoUserId = new mongoose.Types.ObjectId().toString();
    
    global.mockUsers.push({
      _id: demoUserId,
      name: 'Demo User',
      email: 'demo@taskflow.com',
      password: hashedPassword,
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=DU&backgroundColor=4f46e5,6366f1',
      createdAt: new Date().toISOString()
    });

    // Seed tasks for this demo user
    const now = new Date();
    global.mockTasks.push(
      {
        _id: new mongoose.Types.ObjectId().toString(),
        title: 'Design platform typography and HSL themes',
        description: 'Establish Outfits and Inter fonts as display defaults. Set up elegant HSL color properties for borders, cards, and hover states.',
        status: 'completed',
        priority: 'high',
        dueDate: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        tags: ['UI', 'theme', 'aesthetics'],
        completed: true,
        userId: demoUserId,
        createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        _id: new mongoose.Types.ObjectId().toString(),
        title: 'Configure JWT authentication cookies',
        description: 'Implement token signing using secure, HttpOnly, and strict SameSite cookies. Safeguard user routes using authMiddleware checks.',
        status: 'completed',
        priority: 'high',
        dueDate: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
        tags: ['backend', 'auth', 'security'],
        completed: true,
        userId: demoUserId,
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
      },
      {
        _id: new mongoose.Types.ObjectId().toString(),
        title: 'Optimize Socket.io layout drag triggers',
        description: 'Bind pointer sensors with activation distance thresholds to prevent jitter. Connect mutations to React Query cache invalidators.',
        status: 'in_progress',
        priority: 'medium',
        dueDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ['sockets', 'core', 'dnd'],
        completed: false,
        userId: demoUserId,
        createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        _id: new mongoose.Types.ObjectId().toString(),
        title: 'Test multi-session real-time latency states',
        description: 'Spin up two separate private browser instances. Drag cards in Window A and verify instantaneous fluid transitions in Window B.',
        status: 'review',
        priority: 'medium',
        dueDate: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ['QA', 'sync', 'sockets'],
        completed: false,
        userId: demoUserId,
        createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        _id: new mongoose.Types.ObjectId().toString(),
        title: 'Deploy production build bundles to Vercel',
        description: 'Optimize Next.js server actions, clean out unutilized PostCSS imports, and configure static route caching definitions.',
        status: 'todo',
        priority: 'low',
        dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ['deploy', 'ops', 'vercel'],
        completed: false,
        userId: demoUserId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    );
    console.log('\x1b[32m[TaskFlow Mock DB]: Pre-seeded Demo User ("demo@taskflow.com" / "password123") successfully!\x1b[0m');
  } catch (err) {
    console.error('[Demo User Seeding Error]:', err.message);
  }
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskflow', {
      serverSelectionTimeoutMS: 2000, // Timeout quickly to trigger fallback immediately
    });
    console.log(`\x1b[32m[MongoDB Connected]: ${conn.connection.host}\x1b[0m`);
  } catch (error) {
    console.error(`\x1b[31m[MongoDB Connection Error]: ${error.message}\x1b[0m`);
    console.log('\x1b[33mNo active MongoDB daemon detected. Swiveling automatically to in-memory fallback repository...\x1b[0m');
    
    // Set active mock indicators
    global.useMockDatabase = true;
    console.log('\x1b[32m[TaskFlow Mock DB Active]: High-fidelity mock datastore initialized with zero configuration.\x1b[0m');
    
    // Pre-register the standard demo user
    await seedDemoUser();
  }
};

module.exports = connectDB;
