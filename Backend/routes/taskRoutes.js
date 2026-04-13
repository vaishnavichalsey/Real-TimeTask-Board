const express = require('express');
const jwt = require('jsonwebtoken');
const Task = require('../models/Task');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_dev';const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

module.exports = function (io) {
  const router = express.Router();

  router.use(authenticate);  router.get('/', async (req, res) => {
    try {
      const tasks = await Task.find({}).sort({ updatedAt: -1 });
      res.json(tasks);
    } catch (err) {
      res.status(500).json({ error: 'Server error' });
    }
  });  router.post('/', async (req, res) => {
    try {
      const { title, description } = req.body;
      if (!title) return res.status(400).json({ error: 'Title is required' });

      const task = new Task({ title, description });
      await task.save();

      io.emit('task_created', task);
      res.status(201).json(task);
    } catch (err) {
      res.status(500).json({ error: 'Server error' });
    }
  });  router.put('/:id', async (req, res) => {
    try {
      const { title, description, status, updatedAt } = req.body;

      const task = await Task.findById(req.params.id);
      if (!task) return res.status(404).json({ error: 'Task not found' });      if (updatedAt) {
        const clientTime = new Date(updatedAt).getTime();
        const dbTime = new Date(task.updatedAt).getTime();        if (clientTime < dbTime) {
          return res.status(409).json({
            error: 'Conflict: Task was updated by another user',
            currentTask: task
          });
        }
      }

      if (title) task.title = title;
      if (description !== undefined) task.description = description;
      if (status) task.status = status;

      await task.save();

      io.emit('task_updated', task);
      res.json(task);
    } catch (err) {
      res.status(500).json({ error: 'Server error' });
    }
  });  router.delete('/:id', async (req, res) => {
    try {
      const task = await Task.findByIdAndDelete(req.params.id);
      if (!task) return res.status(404).json({ error: 'Task not found' });

      io.emit('task_deleted', req.params.id);
      res.json({ message: 'Task removed' });
    } catch (err) {
      res.status(500).json({ error: 'Server error' });
    }
  });

  return router;
};
