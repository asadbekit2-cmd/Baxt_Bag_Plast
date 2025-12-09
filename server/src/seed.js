const db = require('./config/database');

// Seed data
const seedData = () => {
    console.log('Seeding database...');

    // Insert sample workers
    const workers = [
        ['Azizbek T.', '+998 90 123 45 67', 'active'],
        ['Sardor M.', '+998 91 234 56 78', 'active'],
        ['Malika K.', '+998 93 345 67 89', 'inactive'],
        ['Jamshid A.', '+998 94 456 78 90', 'active']
    ];

    workers.forEach(worker => {
        db.run('INSERT INTO workers (full_name, phone_number, status) VALUES (?, ?, ?)', worker);
    });

    // Insert sample products
    const products = [
        ['Bag Type A', 500, 800],
        ['Bag Type B', 750, 1200],
        ['Bag Type C', 1200, 1800]
    ];

    products.forEach(product => {
        db.run('INSERT INTO products (name, production_price, sales_price) VALUES (?, ?, ?)', product);
    });

    // Insert sample production entries
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    const productionEntries = [
        [1, 1, 50, 500, 25000, today, 'Morning shift'],
        [1, 2, 20, 750, 15000, today, 'Afternoon shift'],
        [2, 1, 85, 500, 42500, today, null],
        [4, 3, 30, 1200, 36000, today, null],
        [1, 1, 100, 500, 50000, yesterday, null],
        [2, 2, 40, 750, 30000, yesterday, null]
    ];

    productionEntries.forEach(entry => {
        db.run(
            'INSERT INTO production_entries (worker_id, product_id, quantity, price_per_unit, total_income, date, comment) VALUES (?, ?, ?, ?, ?, ?, ?)',
            entry
        );
    });

    // Insert sample advances
    const advances = [
        [1, 50000, '2024-12-01', 'Lunch money'],
        [1, 50000, '2024-12-05', 'Urgent need'],
        [2, 30000, '2024-12-03', 'Transport']
    ];

    advances.forEach(advance => {
        db.run('INSERT INTO advances (worker_id, amount, date, comment) VALUES (?, ?, ?, ?)', advance);
    });

    console.log('Database seeded successfully!');
};

// Run seed after a short delay to ensure tables are created
setTimeout(seedData, 1000);
