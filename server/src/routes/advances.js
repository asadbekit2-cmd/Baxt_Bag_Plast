const express = require('express');
const router = express.Router();
const advancesController = require('../controllers/advancesController');

// GET all advances (with optional filters)
router.get('/', advancesController.getAllAdvances);

// GET advance by ID
router.get('/:id', advancesController.getAdvanceById);

// GET worker salary calculation
router.get('/worker/:worker_id/salary', advancesController.getWorkerSalary);

// POST create new advance
router.post('/', advancesController.createAdvance);

// PUT update advance
router.put('/:id', advancesController.updateAdvance);

// DELETE advance
router.delete('/:id', advancesController.deleteAdvance);

module.exports = router;
