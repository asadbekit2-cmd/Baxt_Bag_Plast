import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, Package, ShoppingCart, DollarSign, Award, RefreshCw, FileText, FileSpreadsheet } from 'lucide-react';
import { workersAPI, productsAPI, productionAPI, salesAPI, advancesAPI } from '../services/api';

const Analytics = () => {
    const [loading, setLoading] = useState(true);
    const [rawData, setRawData] = useState({
        production: [],
        sales: []
    });
    const [stats, setStats] = useState({
        totalWorkers: 0,
        activeWorkers: 0,
        totalProducts: 0,
        todayProduction: 0,
        monthProduction: 0,
        todaySales: 0,
        monthSales: 0,
        totalAdvances: 0,
        topProducts: []
    });

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const [workers, products, production, sales, advances] = await Promise.all([
                workersAPI.getAll(),
                productsAPI.getAll(),
                productionAPI.getAll({}),
                salesAPI.getAll({}),
                advancesAPI.getAll({})
            ]);

            const today = new Date().toISOString().split('T')[0];
            const currentMonth = new Date().toISOString().slice(0, 7);

            // Calculate statistics
            const activeWorkers = workers.filter(w => w.status === 'active').length;

            const todayProduction = production
                .filter(p => p.date === today)
                .reduce((sum, p) => sum + p.total_income, 0);

            const monthProduction = production
                .filter(p => p.date.startsWith(currentMonth))
                .reduce((sum, p) => sum + p.total_income, 0);

            const todaySales = sales
                .filter(s => s.date === today)
                .reduce((sum, s) => sum + s.total_revenue, 0);

            const monthSales = sales
                .filter(s => s.date.startsWith(currentMonth))
                .reduce((sum, s) => sum + s.total_revenue, 0);

            const totalAdvances = advances.reduce((sum, a) => sum + a.amount, 0);

            // Calculate top products
            const productStats = {};
            production.forEach(p => {
                if (!productStats[p.product_id]) {
                    productStats[p.product_id] = {
                        name: p.product_name,
                        quantity: 0,
                        revenue: 0
                    };
                }
                productStats[p.product_id].quantity += p.quantity;
                productStats[p.product_id].revenue += p.total_income;
            });

            const topProducts = Object.values(productStats)
                .sort((a, b) => b.revenue - a.revenue)
                .slice(0, 5);

            setRawData({
                production,
                sales
            });

            setStats({
                totalWorkers: workers.length,
                activeWorkers,
                totalProducts: products.length,
                todayProduction,
                monthProduction,
                todaySales,
                monthSales,
                totalAdvances,
                topProducts
            });
        } catch (err) {
            console.error('Error fetching analytics:', err);
        } finally {
            setLoading(false);
        }
    };

    const downloadFile = (content, filename, type) => {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const generateDailyReport = (format) => {
        const today = new Date().toISOString().split('T')[0];
        const dateStr = new Date().toLocaleDateString();

        // Filter data for today
        const todayProd = rawData.production.filter(p => p.date === today);
        const todaySales = rawData.sales.filter(s => s.date === today);

        if (format === 'txt') {
            let content = `BAXT BAG PLAST - DAILY REPORT\nDate: ${dateStr}\n\n`;
            content += `SUMMARY\n----------------------------\n`;
            content += `Production Revenue: ${stats.todayProduction.toLocaleString()} UZS\n`;
            content += `Sales Revenue:      ${stats.todaySales.toLocaleString()} UZS\n`;
            content += `Total Revenue:      ${(stats.todayProduction + stats.todaySales).toLocaleString()} UZS\n\n`;

            content += `PRODUCTION DETAILS (${todayProd.length} entries)\n----------------------------\n`;
            if (todayProd.length === 0) content += "No production entries today.\n";
            todayProd.forEach(p => {
                content += `- ${p.product_name}: ${p.quantity} units (${p.total_income.toLocaleString()} UZS) - ${p.worker_name}\n`;
            });

            content += `\nSALES DETAILS (${todaySales.length} entries)\n----------------------------\n`;
            if (todaySales.length === 0) content += "No sales entries today.\n";
            todaySales.forEach(s => {
                content += `- ${s.product_name}: ${s.quantity} units (${s.total_revenue.toLocaleString()} UZS)\n`;
            });

            downloadFile(content, `daily_report_${today}.txt`, 'text/plain');
        } else if (format === 'csv') {
            let content = "Type,Date,Product,Quantity,Price,Total,Worker/Customer\n";

            todayProd.forEach(p => {
                content += `Production,${p.date},"${p.product_name}",${p.quantity},${p.price_per_unit},${p.total_income},"${p.worker_name}"\n`;
            });

            todaySales.forEach(s => {
                content += `Sale,${s.date},"${s.product_name}",${s.quantity},${s.price},${s.total_revenue},N/A\n`;
            });

            downloadFile(content, `daily_report_${today}.csv`, 'text/csv');
        }
    };

    const generateMonthlyReport = (format) => {
        const currentMonth = new Date().toISOString().slice(0, 7);
        const monthStr = new Date().toLocaleDateString('default', { month: 'long', year: 'numeric' });

        // Filter data for this month
        const monthProd = rawData.production.filter(p => p.date.startsWith(currentMonth));
        const monthSales = rawData.sales.filter(s => s.date.startsWith(currentMonth));

        if (format === 'txt') {
            let content = `BAXT BAG PLAST - MONTHLY REPORT\nMonth: ${monthStr}\n\n`;
            content += `SUMMARY\n----------------------------\n`;
            content += `Production Revenue: ${stats.monthProduction.toLocaleString()} UZS\n`;
            content += `Sales Revenue:      ${stats.monthSales.toLocaleString()} UZS\n`;
            content += `Total Revenue:      ${(stats.monthProduction + stats.monthSales).toLocaleString()} UZS\n`;
            content += `Total Advances:     ${stats.totalAdvances.toLocaleString()} UZS\n`;
            content += `Net Revenue:        ${(stats.monthProduction + stats.monthSales).toLocaleString()} UZS\n\n`;

            content += `TOP PRODUCTS\n----------------------------\n`;
            stats.topProducts.forEach((p, i) => {
                content += `${i + 1}. ${p.name}: ${p.revenue.toLocaleString()} UZS (${p.quantity} units)\n`;
            });

            downloadFile(content, `monthly_report_${currentMonth}.txt`, 'text/plain');
        } else if (format === 'csv') {
            let content = "Type,Date,Product,Quantity,Price,Total,Worker/Customer\n";

            monthProd.forEach(p => {
                content += `Production,${p.date},"${p.product_name}",${p.quantity},${p.price_per_unit},${p.total_income},"${p.worker_name}"\n`;
            });

            monthSales.forEach(s => {
                content += `Sale,${s.date},"${s.product_name}",${s.quantity},${s.price},${s.total_revenue},N/A\n`;
            });

            downloadFile(content, `monthly_report_${currentMonth}.csv`, 'text/csv');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading analytics...</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
                    <p className="text-gray-500">Overview of your business performance</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <div className="flex gap-2">
                        <button
                            onClick={() => generateDailyReport('txt')}
                            className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm text-sm"
                            title="Export Daily Report (TXT)"
                        >
                            <FileText className="w-4 h-4" /> Daily
                        </button>
                        <button
                            onClick={() => generateDailyReport('csv')}
                            className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm text-sm"
                            title="Export Daily Report (Excel)"
                        >
                            <FileSpreadsheet className="w-4 h-4 text-green-600" /> Daily
                        </button>
                    </div>
                    <div className="w-px h-8 bg-gray-200 mx-1 hidden md:block"></div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => generateMonthlyReport('txt')}
                            className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm text-sm"
                            title="Export Monthly Report (TXT)"
                        >
                            <FileText className="w-4 h-4" /> Monthly
                        </button>
                        <button
                            onClick={() => generateMonthlyReport('csv')}
                            className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm text-sm"
                            title="Export Monthly Report (Excel)"
                        >
                            <FileSpreadsheet className="w-4 h-4 text-green-600" /> Monthly
                        </button>
                    </div>
                    <div className="w-px h-8 bg-gray-200 mx-1 hidden md:block"></div>
                    <button
                        onClick={fetchAnalytics}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        {loading ? 'Refreshing...' : 'Refresh'}
                    </button>
                </div>
            </div>

            {/* Daily Statistics */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Performance</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Production Revenue</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.todayProduction.toLocaleString()} UZS</p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Sales Revenue</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.todaySales.toLocaleString()} UZS</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg text-green-600">
                                <ShoppingCart className="w-6 h-6" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Total Today</p>
                                <p className="text-2xl font-bold text-green-600 mt-1">{(stats.todayProduction + stats.todaySales).toLocaleString()} UZS</p>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
                                <DollarSign className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Monthly Statistics */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">This Month's Performance</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Production</p>
                                <p className="text-xl font-bold text-gray-900 mt-1">{stats.monthProduction.toLocaleString()}</p>
                            </div>
                            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                <TrendingUp className="w-5 h-5" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Sales</p>
                                <p className="text-xl font-bold text-gray-900 mt-1">{stats.monthSales.toLocaleString()}</p>
                            </div>
                            <div className="p-2 bg-green-50 rounded-lg text-green-600">
                                <ShoppingCart className="w-5 h-5" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Advances Paid</p>
                                <p className="text-xl font-bold text-red-600 mt-1">-{stats.totalAdvances.toLocaleString()}</p>
                            </div>
                            <div className="p-2 bg-red-50 rounded-lg text-red-600">
                                <DollarSign className="w-5 h-5" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-100 ring-1 ring-blue-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-blue-600 font-medium">Net Revenue</p>
                                <p className="text-xl font-bold text-blue-700 mt-1">{(stats.monthProduction + stats.monthSales).toLocaleString()}</p>
                            </div>
                            <div className="p-2 bg-blue-600 rounded-lg text-white">
                                <DollarSign className="w-5 h-5" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Overview Cards */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Business Overview</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Total Workers</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalWorkers}</p>
                                <p className="text-xs text-green-600 mt-1">{stats.activeWorkers} active</p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                                <Users className="w-6 h-6" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Total Products</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalProducts}</p>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
                                <Package className="w-6 h-6" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Active Products</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.topProducts.length}</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg text-green-600">
                                <Award className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Products */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Products by Revenue</h2>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    {stats.topProducts.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">No production data yet.</div>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-300">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="py-3.5 pl-6 pr-3 text-left text-sm font-semibold text-gray-900">Rank</th>
                                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Product</th>
                                    <th className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Quantity</th>
                                    <th className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Revenue</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {stats.topProducts.map((product, index) => (
                                    <tr key={index}>
                                        <td className="whitespace-nowrap py-4 pl-6 pr-3 text-sm">
                                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold">
                                                {index + 1}
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm font-medium text-gray-900">{product.name}</td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 text-right">{product.quantity.toLocaleString()}</td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-green-600 text-right font-medium">{product.revenue.toLocaleString()} UZS</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Analytics;
