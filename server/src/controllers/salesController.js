const db = require('../config/database');

// Get all sales entries with optional filters
exports.getAllSales = (req, res) => {
    const { product_id, start_date, end_date } = req.query;
    let query = `
        SELECT s.*, p.name as product_name 
        FROM sales_entries s
        LEFT JOIN products p ON s.product_id = p.id
        WHERE 1=1
    `;
    const params = [];

    if (product_id) {
        query += ' AND s.product_id = ?';
        params.push(product_id);
    }
    if (start_date) {
        query += ' AND s.date >= ?';
        params.push(start_date);
    }
    if (end_date) {
        query += ' AND s.date <= ?';
        params.push(end_date);
    }

    query += ' ORDER BY s.date DESC, s.created_at DESC';

    db.all(query, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
};

// Get single sales entry
exports.getSalesById = (req, res) => {
    const { id } = req.params;
    const query = `
        SELECT s.*, p.name as product_name 
        FROM sales_entries s
        LEFT JOIN products p ON s.product_id = p.id
        WHERE s.id = ?
    `;

    db.get(query, [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Sales entry not found' });
        }
        res.json(row);
    });
};

// Create new sales entry
exports.createSales = (req, res) => {
    const { product_id, quantity, price_per_unit, date, comment } = req.body;

    if (!product_id || !quantity || !price_per_unit) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const total_revenue = quantity * price_per_unit;
    const saleDate = date || new Date().toISOString().split('T')[0];

    const query = `
        INSERT INTO sales_entries (product_id, quantity, price_per_unit, total_revenue, date, comment)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.run(query, [product_id, quantity, price_per_unit, total_revenue, saleDate, comment], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
            id: this.lastID,
            product_id,
            quantity,
            price_per_unit,
            total_revenue,
            date: saleDate,
            comment
        });
    });
};

// Update sales entry
exports.updateSales = (req, res) => {
    const { id } = req.params;
    const { product_id, quantity, price_per_unit, date, comment } = req.body;

    const total_revenue = quantity * price_per_unit;

    const query = `
        UPDATE sales_entries 
        SET product_id = ?, quantity = ?, price_per_unit = ?, total_revenue = ?, date = ?, comment = ?
        WHERE id = ?
    `;

    db.run(query, [product_id, quantity, price_per_unit, total_revenue, date, comment, id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Sales entry not found' });
        }
        res.json({ message: 'Sales entry updated successfully' });
    });
};

// Delete sales entry
exports.deleteSales = (req, res) => {
    const { id } = req.params;

    db.run('DELETE FROM sales_entries WHERE id = ?', [id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Sales entry not found' });
        }
        res.json({ message: 'Sales entry deleted successfully' });
    });
};
