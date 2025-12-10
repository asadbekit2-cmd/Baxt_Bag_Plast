const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/database');
const workersRoutes = require('./routes/workers');
const productsRoutes = require('./routes/products');
const productionRoutes = require('./routes/production');
const advancesRoutes = require('./routes/advances');
const salesRoutes = require('./routes/sales');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/workers', workersRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/advances', advancesRoutes);
app.use('/api/sales', salesRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
