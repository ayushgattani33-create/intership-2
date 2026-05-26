const express = require('express');
const router = express.Router();
const {
  getTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { taskRules, validate } = require('../middleware/validator');

// All task routes are protected by Auth validation
router.use(protect);

router.route('/')
  .get(getTasks)
  .post(taskRules, validate, createTask);

router.route('/:id')
  .put(taskRules, validate, updateTask)
  .delete(deleteTask);

router.patch('/:id/status', updateTaskStatus);

module.exports = router;
