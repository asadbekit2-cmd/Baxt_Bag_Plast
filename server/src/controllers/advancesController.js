const db = require('../config/database');

// Get all advances
exports.getAllAdvances = (req, res) => {
    const { worker_id, start_date, end_date } = req.query;

    let query = `
    SELECT 
      adv.*,
      w.full_name as worker_name
    FROM advances adv
    JOIN workers w ON adv.worker_id = w.id
    WHERE 1=1
  `;

    const params = [];

    if (worker_id) {
        query += ' AND adv.worker_id = ?';
        params.push(worker_id);
    }

    if (start_date && end_date) {
        query += ' AND adv.date BETWEEN ? AND ?';
        params.push(start_date, end_date);
    }

    query += ' ORDER BY adv.date DESC, adv.created_at DESC';

    db.all(query, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
};

// Get advance by ID
exports.getAdvanceById = (req, res) => {
    const { id } = req.params;

    const query = `
    SELECT 
      adv.*,
      w.full_name as worker_name
    FROM advances adv
    JOIN workers w ON adv.worker_id = w.id
    WHERE adv.id = ?
  `;

    db.get(query, [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Advance not found' });
        }
        res.json(row);
    });
};

// Create new advance
exports.createAdvance = (req, res) => {
    const { worker_id, amount, date, comment } = req.body;

    if (!worker_id || !amount || !date) {
        return res.status(400).json({
            error: 'Worker ID, amount, and date are required'
        });
    }

    const query = `
    INSERT INTO advances (worker_id, amount, date, comment) 
    VALUES (?, ?, ?, ?)
  `;

    db.run(query, [worker_id, amount, date, comment], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
            id: this.lastID,
            worker_id,
            amount,
            date,
            comment
        });
    });
};

// Update advance
exports.updateAdvance = (req, res) => {
    const { id } = req.params;
    const { worker_id, amount, date, comment } = req.body;

    const query = `
    UPDATE advances 
    SET worker_id = ?, amount = ?, date = ?, comment = ?
    WHERE id = ?
  `;

    db.run(query, [worker_id, amount, date, comment, id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Advance not found' });
        }
        res.json({ id, worker_id, amount, date, comment });
    });
};

// Delete advance
exports.deleteAdvance = (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM advances WHERE id = ?';

    db.run(query, [id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Advance not found' });
        }
        res.json({ message: 'Advance deleted successfully' });
    });
};

// Get worker salary calculation
exports.getWorkerSalary = (req, res) => {
    const { worker_id } = req.params;
    const { year, month } = req.query;

    // Get total earnings
    let earningsQuery = `
    SELECT COALESCE(SUM(total_income), 0) as total_earnings
    FROM production_entries
    WHERE worker_id = ?
  `;

    // Get total advances
    let advancesQuery = `
    SELECT COALESCE(SUM(amount), 0) as total_advances
    FROM advances
    WHERE worker_id = ?
  `;

    const params = [worker_id];

    if (year && month) {
        earningsQuery += ` AND strftime('%Y', date) = ? AND strftime('%m', date) = ?`;
        advancesQuery += ` AND strftime('%Y', date) = ? AND strftime('%m', date) = ?`;
        params.push(year, month.padStart(2, '0'));
    }

    db.get(earningsQuery, params, (err, earnings) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        db.get(advancesQuery, params, (err, advances) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            const net_payable = earnings.total_earnings - advances.total_advances;

            res.json({
                worker_id,
                period: year && month ? `${year}-${month}` : 'all_time',
                total_earnings: earnings.total_earnings,
                total_advances: advances.total_advances,
                net_payable
            });
        });
    });
};
