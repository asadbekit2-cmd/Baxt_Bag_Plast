const express = require('express');
const router = express.Router();
const productionController = require('../controllers/productionController');

// GET all production entries (with optional filters)
router.get('/', productionController.getAllProduction);

// GET production entry by ID
router.get('/:id', productionController.getProductionById);

// GET daily summary for a worker
router.get('/worker/:worker_id/daily', productionController.getDailySummary);

// GET monthly summary for a worker
router.get('/worker/:worker_id/monthly', productionController.getMonthlySummary);

// POST create new production entry
router.post('/', productionController.createProduction);

// PUT update production entry
router.put('/:id', productionController.updateProduction);

// DELETE production entry
router.delete('/:id', productionController.deleteProduction);

module.exports = router;
