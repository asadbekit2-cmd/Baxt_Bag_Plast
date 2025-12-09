import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Calendar, DollarSign, TrendingUp, CreditCard } from 'lucide-react';
import GiveAdvanceModal from '../components/GiveAdvanceModal';

// Mock Data
const WORKER_DATA = {
    id: 1,
    name: 'Azizbek T.',
    status: 'active',
    balance: 450000,
    stats: {
        todayEarnings: 45000,
        monthEarnings: 850000,
        advances: 100000,
        netPayable: 750000,
    },
    products: [
        { id: 1, name: 'Bag Type A', price: 500 },
        { id: 2, name: 'Bag Type B', price: 750 },
        { id: 3, name: 'Bag Type C', price: 1200 },
    ],
    history: [
        { id: 101, date: '2023-10-25', product: 'Bag Type A', qty: 50, total: 25000 },
        { id: 102, date: '2023-10-25', product: 'Bag Type B', qty: 20, total: 15000 },
        { id: 103, date: '2023-10-24', product: 'Bag Type A', qty: 100, total: 50000 },
    ],
    advances: [
        { id: 1, date: '2023-10-10', amount: 50000, comment: 'Lunch' },
        { id: 2, date: '2023-10-20', amount: 50000, comment: 'Urgent' },
    ]
};

const WorkerDetails = () => {
    const { id } = useParams();
    const [activeTab, setActiveTab] = useState('daily');
    const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        productId: '',
        quantity: '',
        price: '',
        comment: ''
    });

    // Handle product selection to auto-fill price
    const handleProductChange = (e) => {
        const prodId = parseInt(e.target.value);
        const product = WORKER_DATA.products.find(p => p.id === prodId);
        setFormData({
            ...formData,
            productId: prodId,
            price: product ? product.price : '',
        });
    };

    const calculateTotal = () => {
        const qty = parseFloat(formData.quantity) || 0;
        const price = parseFloat(formData.price) || 0;
        return qty * price;
    };

    const handleGiveAdvance = (advanceData) => {
        console.log('Giving advance:', advanceData);
        alert(`Advance recorded: ${advanceData.amount}`);
    };

    return (
        <div className="space-y-6">
            <GiveAdvanceModal
                isOpen={isAdvanceModalOpen}
                onClose={() => setIsAdvanceModalOpen(false)}
                onSave={handleGiveAdvance}
                maxAmount={WORKER_DATA.stats.netPayable}
            />

            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowLeft className="w-6 h-6 text-gray-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{WORKER_DATA.name}</h1>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {WORKER_DATA.status}
                        </span>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                        Edit Profile
                    </button>
                    <button
                        onClick={() => setIsAdvanceModalOpen(true)}
                        className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 shadow-sm"
                    >
                        Give Advance
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Today's Earnings</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">{WORKER_DATA.stats.todayEarnings.toLocaleString()}</p>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Month Earnings</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">{WORKER_DATA.stats.monthEarnings.toLocaleString()}</p>
                        </div>
                        <div className="p-2 bg-green-50 rounded-lg text-green-600">
                            <Calendar className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Advances Taken</p>
                            <p className="text-xl font-bold text-red-600 mt-1">-{WORKER_DATA.stats.advances.toLocaleString()}</p>
                        </div>
                        <div className="p-2 bg-red-50 rounded-lg text-red-600">
                            <CreditCard className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-blue-100 ring-1 ring-blue-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-blue-600 font-medium">Net Payable</p>
                            <p className="text-2xl font-bold text-blue-700 mt-1">{WORKER_DATA.stats.netPayable.toLocaleString()}</p>
                        </div>
                        <div className="p-2 bg-blue-600 rounded-lg text-white">
                            <DollarSign className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Production Entry Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">Add Production</h2>
                        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                                <select
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2"
                                    value={formData.productId}
                                    onChange={handleProductChange}
                                >
                                    <option value="">Select a product...</option>
                                    {WORKER_DATA.products.map(p => (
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
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                                    <input
                                        type="number"
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2 bg-gray-50"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                                <span className="text-sm text-gray-500">Total Income:</span>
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

                            <button className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                                <Save className="w-4 h-4 mr-2" />
                                Save Entry
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right Column: History & Tabs */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="border-b border-gray-200">
                            <nav className="flex -mb-px">
                                <button
                                    onClick={() => setActiveTab('daily')}
                                    className={`flex-1 py-4 px-1 text-center border-b-2 font-medium text-sm ${activeTab === 'daily'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    Daily Log
                                </button>
                                <button
                                    onClick={() => setActiveTab('monthly')}
                                    className={`flex-1 py-4 px-1 text-center border-b-2 font-medium text-sm ${activeTab === 'monthly'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    Monthly Summary
                                </button>
                                <button
                                    onClick={() => setActiveTab('advances')}
                                    className={`flex-1 py-4 px-1 text-center border-b-2 font-medium text-sm ${activeTab === 'advances'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    Advances
                                </button>
                            </nav>
                        </div>

                        <div className="p-4">
                            {activeTab === 'daily' && (
                                <div className="space-y-4">
                                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">Recent Entries</h3>
                                    <div className="overflow-hidden ring-1 ring-black ring-opacity-5 rounded-lg">
                                        <table className="min-w-full divide-y divide-gray-300">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900">Date</th>
                                                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Product</th>
                                                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Qty</th>
                                                    <th className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Total</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200 bg-white">
                                                {WORKER_DATA.history.map((entry) => (
                                                    <tr key={entry.id}>
                                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900">{entry.date}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{entry.product}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{entry.qty}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 text-right font-medium">{entry.total.toLocaleString()}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'monthly' && (
                                <div className="text-center py-8 text-gray-500">
                                    Monthly summary chart will be here.
                                </div>
                            )}

                            {activeTab === 'advances' && (
                                <div className="space-y-4">
                                    <div className="overflow-hidden ring-1 ring-black ring-opacity-5 rounded-lg">
                                        <table className="min-w-full divide-y divide-gray-300">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900">Date</th>
                                                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Comment</th>
                                                    <th className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200 bg-white">
                                                {WORKER_DATA.advances.map((adv) => (
                                                    <tr key={adv.id}>
                                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900">{adv.date}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{adv.comment}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-red-600 text-right font-medium">-{adv.amount.toLocaleString()}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WorkerDetails;
