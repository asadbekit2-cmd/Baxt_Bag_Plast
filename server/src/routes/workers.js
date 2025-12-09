const express = require('express');
const router = express.Router();
const workersController = require('../controllers/workersController');

// GET all workers
router.get('/', workersController.getAllWorkers);

// GET worker by ID
router.get('/:id', workersController.getWorkerById);

// GET worker statistics
router.get('/:id/stats', workersController.getWorkerStats);

// POST create new worker
router.post('/', workersController.createWorker);

// PUT update worker
router.put('/:id', workersController.updateWorker);

// DELETE worker
router.delete('/:id', workersController.deleteWorker);

module.exports = router;
