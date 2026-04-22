const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { validateTask, validatePagination } = require('../middleware/validate');
const TaskStore = require('../models/task');
const router = express.Router();

// All task routes require authentication
router.use(authenticateToken);

// GET /api/tasks — List tasks with pagination, filtering, search
router.get('/', validatePagination, (req, res, next) => {
  try {
    const { page, limit } = req.pagination;
    const { status, search } = req.query;
    
    const result = TaskStore.getAll({ page, limit, status, search });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/tasks/:id — Get single task
router.get('/:id', (req, res, next) => {
  try {
    const task = TaskStore.getById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks — Create task
router.post('/', validateTask, (req, res, next) => {
  try {
    const { title, description, status } = req.body;
    const task = TaskStore.create({ title, description, status });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/tasks/:id — Update task
router.patch('/:id', (req, res, next) => {
  try {
    const { title, description, status } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;
    
    const task = TaskStore.update(req.params.id, updates);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/:id — Delete task
router.delete('/:id', (req, res, next) => {
  try {
    const deleted = TaskStore.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
