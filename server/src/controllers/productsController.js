const db = require('../config/database');

// Get all products
exports.getAllProducts = (req, res) => {
    const query = 'SELECT * FROM products ORDER BY created_at DESC';

    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
};

// Get product by ID
exports.getProductById = (req, res) => {
    const { id } = req.params;

    db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(row);
    });
};

// Create new product
exports.createProduct = (req, res) => {
    const { name, production_price, sales_price } = req.body;

    if (!name || !production_price) {
        return res.status(400).json({ error: 'Name and production price are required' });
    }

    const query = 'INSERT INTO products (name, production_price, sales_price) VALUES (?, ?, ?)';

    db.run(query, [name, production_price, sales_price || null], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, name, production_price, sales_price });
    });
};

// Update product
exports.updateProduct = (req, res) => {
    const { id } = req.params;
    const { name, production_price, sales_price } = req.body;

    const query = 'UPDATE products SET name = ?, production_price = ?, sales_price = ? WHERE id = ?';

    db.run(query, [name, production_price, sales_price, id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ id, name, production_price, sales_price });
    });
};

// Delete product
exports.deleteProduct = (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM products WHERE id = ?';

    db.run(query, [id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ message: 'Product deleted successfully' });
    });
};
