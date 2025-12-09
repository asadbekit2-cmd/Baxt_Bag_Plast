const db = require('../config/database');

// Get all workers
exports.getAllWorkers = (req, res) => {
    const query = `
    SELECT 
      w.*,
      COALESCE(SUM(pe.total_income), 0) as total_earnings,
      COALESCE(SUM(adv.amount), 0) as total_advances,
      COALESCE(SUM(pe.total_income), 0) - COALESCE(SUM(adv.amount), 0) as balance
    FROM workers w
    LEFT JOIN production_entries pe ON w.id = pe.worker_id
    LEFT JOIN advances adv ON w.id = adv.worker_id
    GROUP BY w.id
    ORDER BY w.created_at DESC
  `;

    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
};

// Get worker by ID
exports.getWorkerById = (req, res) => {
    const { id } = req.params;

    const query = `
    SELECT 
      w.*,
      COALESCE(SUM(pe.total_income), 0) as total_earnings,
      COALESCE(SUM(adv.amount), 0) as total_advances,
      COALESCE(SUM(pe.total_income), 0) - COALESCE(SUM(adv.amount), 0) as balance
    FROM workers w
    LEFT JOIN production_entries pe ON w.id = pe.worker_id
    LEFT JOIN advances adv ON w.id = adv.worker_id
    WHERE w.id = ?
    GROUP BY w.id
  `;

    db.get(query, [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Worker not found' });
        }
        res.json(row);
    });
};

// Create new worker
exports.createWorker = (req, res) => {
    const { full_name, phone_number, status = 'active' } = req.body;

    if (!full_name) {
        return res.status(400).json({ error: 'Full name is required' });
    }

    const query = 'INSERT INTO workers (full_name, phone_number, status) VALUES (?, ?, ?)';

    db.run(query, [full_name, phone_number, status], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, full_name, phone_number, status });
    });
};

// Update worker
exports.updateWorker = (req, res) => {
    const { id } = req.params;
    const { full_name, phone_number, status } = req.body;

    const query = 'UPDATE workers SET full_name = ?, phone_number = ?, status = ? WHERE id = ?';

    db.run(query, [full_name, phone_number, status, id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Worker not found' });
        }
        res.json({ id, full_name, phone_number, status });
    });
};

// Delete worker
exports.deleteWorker = (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM workers WHERE id = ?';

    db.run(query, [id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Worker not found' });
        }
        res.json({ message: 'Worker deleted successfully' });
    });
};

// Get worker statistics
exports.getWorkerStats = (req, res) => {
    const { id } = req.params;
    const { startDate, endDate } = req.query;

    let query = `
    SELECT 
      COALESCE(SUM(pe.total_income), 0) as total_earnings,
      COALESCE(COUNT(DISTINCT pe.date), 0) as days_worked,
      COALESCE(SUM(pe.quantity), 0) as total_quantity
    FROM production_entries pe
    WHERE pe.worker_id = ?
  `;

    const params = [id];

    if (startDate && endDate) {
        query += ' AND pe.date BETWEEN ? AND ?';
        params.push(startDate, endDate);
    }

    db.get(query, params, (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(row);
    });
};
