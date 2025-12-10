import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Trash2, TrendingUp, DollarSign } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import { salesAPI, productsAPI } from '../services/api';

const Sales = () => {
    const [sales, setSales] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [stats, setStats] = useState({ today: 0, month: 0, total: 0 });

    const [formData, setFormData] = useState({
        productId: '',
        quantity: '',
        price: '',
        date: new Date().toISOString().split('T')[0],
        comment: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [salesData, productsData] = await Promise.all([
                salesAPI.getAll({}),
                productsAPI.getAll()
            ]);

            console.log('Products loaded:', productsData);
            setSales(salesData);
            setProducts(productsData);
            calculateStats(salesData);
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (salesData) => {
        const today = new Date().toISOString().split('T')[0];
        const currentMonth = new Date().toISOString().slice(0, 7);

        const todaySales = salesData.filter(s => s.date === today)
            .reduce((sum, s) => sum + s.total_revenue, 0);

        const monthSales = salesData.filter(s => s.date.startsWith(currentMonth))
            .reduce((sum, s) => sum + s.total_revenue, 0);

        const totalSales = salesData.reduce((sum, s) => sum + s.total_revenue, 0);

        setStats({ today: todaySales, month: monthSales, total: totalSales });
    };

    const handleProductChange = (e) => {
        const prodId = parseInt(e.target.value);
        const product = products.find(p => p.id === prodId);
        setFormData({
            ...formData,
            productId: prodId,
            price: product ? (product.sales_price || product.production_price || '') : '',
        });
    };

    const calculateTotal = () => {
        const qty = parseFloat(formData.quantity) || 0;
        const price = parseFloat(formData.price) || 0;
        return qty * price;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.productId || !formData.quantity || !formData.price) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            await salesAPI.create({
                product_id: formData.productId,
                quantity: parseInt(formData.quantity),
                price_per_unit: parseFloat(formData.price),
                date: formData.date,
                comment: formData.comment
            });

            setFormData({
                productId: '',
                quantity: '',
                price: '',
                date: new Date().toISOString().split('T')[0],
                comment: ''
            });
            fetchData();
            alert('Sales entry saved successfully!');
        } catch (err) {
            alert('Failed to save sales entry: ' + err.message);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            await salesAPI.delete(deleteTarget.id);
            fetchData();
        } catch (err) {
            alert('Failed to delete sales entry: ' + err.message);
        }
    };

    return (
        <div className="space-y-6">
            <ConfirmDialog
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    handleDelete();
                    setDeleteTarget(null);
                }}
                title="Delete Sales Entry"
                message="Are you sure you want to delete this sales entry?"
                confirmText="Delete"
                danger={true}
            />

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Sales Tracking</h1>
                <p className="text-gray-500">Record and track product sales</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Today's Sales</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">{stats.today.toLocaleString()} UZS</p>
                        </div>
                        <div className="p-2 bg-green-50 rounded-lg text-green-600">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">This Month</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">{stats.month.toLocaleString()} UZS</p>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                            <DollarSign className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total Sales</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">{stats.total.toLocaleString()} UZS</p>
                        </div>
                        <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                            <ShoppingCart className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left: Sales Entry Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">Record Sale</h2>
                        <form className="space-y-4" onSubmit={handleSubmit}>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                                <select
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2"
                                    value={formData.productId}
                                    onChange={handleProductChange}
                                    required
                                >
                                    <option value="">Select a product...</option>
                                    {console.log('Rendering products:', products) || products.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                                    <input
                                        type="number"
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2"
                                        value={formData.quantity}
                                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                                    <input
                                        type="number"
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2 bg-gray-50"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input
                                    type="date"
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                                <span className="text-sm text-gray-500">Total Revenue:</span>
                                <span className="text-lg font-bold text-gray-900">{calculateTotal().toLocaleString()} UZS</span>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Comment (Optional)</label>
                                <textarea
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2"
                                    rows="2"
                                    value={formData.comment}
                                    onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                                ></textarea>
                            </div>

                            <button type="submit" className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">
                                <Plus className="w-4 h-4 mr-2" />
                                Record Sale
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right: Sales History */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-4 border-b border-gray-100">
                            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Sales History</h3>
                        </div>

                        {loading ? (
                            <div className="p-8 text-center text-gray-500">Loading sales...</div>
                        ) : sales.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">No sales entries yet.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-300">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900">Date</th>
                                            <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Product</th>
                                            <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Qty</th>
                                            <th className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Revenue</th>
                                            <th className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {sales.map((sale) => (
                                            <tr key={sale.id}>
                                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900">{sale.date}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{sale.product_name}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{sale.quantity}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-green-600 text-right font-medium">{sale.total_revenue.toLocaleString()}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-right">
                                                    <button
                                                        onClick={() => setDeleteTarget({ id: sale.id })}
                                                        className="text-red-600 hover:text-red-800"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sales;
