const db = require('../config/database');

// Get all production entries
exports.getAllProduction = (req, res) => {
    const { worker_id, date, start_date, end_date } = req.query;

    let query = `
    SELECT 
      pe.*,
      w.full_name as worker_name,
      p.name as product_name
    FROM production_entries pe
    JOIN workers w ON pe.worker_id = w.id
    JOIN products p ON pe.product_id = p.id
    WHERE 1=1
  `;

    const params = [];

    if (worker_id) {
        query += ' AND pe.worker_id = ?';
        params.push(worker_id);
    }

    if (date) {
        query += ' AND pe.date = ?';
        params.push(date);
    }

    if (start_date && end_date) {
        query += ' AND pe.date BETWEEN ? AND ?';
        params.push(start_date, end_date);
    }

    query += ' ORDER BY pe.date DESC, pe.created_at DESC';

    db.all(query, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
};

// Get production entry by ID
exports.getProductionById = (req, res) => {
    const { id } = req.params;

    const query = `
    SELECT 
      pe.*,
      w.full_name as worker_name,
      p.name as product_name
    FROM production_entries pe
    JOIN workers w ON pe.worker_id = w.id
    JOIN products p ON pe.product_id = p.id
    WHERE pe.id = ?
  `;

    db.get(query, [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Production entry not found' });
        }
        res.json(row);
    });
};

// Create new production entry
exports.createProduction = (req, res) => {
    const { worker_id, product_id, quantity, price_per_unit, date, comment } = req.body;

    if (!worker_id || !product_id || !quantity || !price_per_unit || !date) {
        return res.status(400).json({
            error: 'Worker ID, Product ID, quantity, price, and date are required'
        });
    }

    const total_income = quantity * price_per_unit;

    const query = `
    INSERT INTO production_entries 
    (worker_id, product_id, quantity, price_per_unit, total_income, date, comment) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

    db.run(query, [worker_id, product_id, quantity, price_per_unit, total_income, date, comment], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
            id: this.lastID,
            worker_id,
            product_id,
            quantity,
            price_per_unit,
            total_income,
            date,
            comment
        });
    });
};

// Update production entry
exports.updateProduction = (req, res) => {
    const { id } = req.params;
    const { worker_id, product_id, quantity, price_per_unit, date, comment } = req.body;

    const total_income = quantity * price_per_unit;

    const query = `
    UPDATE production_entries 
    SET worker_id = ?, product_id = ?, quantity = ?, price_per_unit = ?, 
        total_income = ?, date = ?, comment = ?
    WHERE id = ?
  `;

    db.run(query, [worker_id, product_id, quantity, price_per_unit, total_income, date, comment, id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Production entry not found' });
        }
        res.json({ id, worker_id, product_id, quantity, price_per_unit, total_income, date, comment });
    });
};

// Delete production entry
exports.deleteProduction = (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM production_entries WHERE id = ?';

    db.run(query, [id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Production entry not found' });
        }
        res.json({ message: 'Production entry deleted successfully' });
    });
};

// Get daily summary for a worker
exports.getDailySummary = (req, res) => {
    const { worker_id } = req.params;
    const { date } = req.query;

    const query = `
    SELECT 
      pe.date,
      COUNT(*) as entry_count,
      SUM(pe.quantity) as total_quantity,
      SUM(pe.total_income) as total_income
    FROM production_entries pe
    WHERE pe.worker_id = ? AND pe.date = ?
    GROUP BY pe.date
  `;

    db.get(query, [worker_id, date], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(row || { date, entry_count: 0, total_quantity: 0, total_income: 0 });
    });
};

// Get monthly summary for a worker
exports.getMonthlySummary = (req, res) => {
    const { worker_id } = req.params;
    const { year, month } = req.query;

    const query = `
    SELECT 
      pe.date,
      SUM(pe.quantity) as daily_quantity,
      SUM(pe.total_income) as daily_income
    FROM production_entries pe
    WHERE pe.worker_id = ?
      AND strftime('%Y', pe.date) = ?
      AND strftime('%m', pe.date) = ?
    GROUP BY pe.date
    ORDER BY pe.date
  `;

    db.all(query, [worker_id, year, month.padStart(2, '0')], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        const total_income = rows.reduce((sum, row) => sum + row.daily_income, 0);
        const total_quantity = rows.reduce((sum, row) => sum + row.daily_quantity, 0);

        res.json({
            year,
            month,
            daily_breakdown: rows,
            total_income,
            total_quantity
        });
    });
};
