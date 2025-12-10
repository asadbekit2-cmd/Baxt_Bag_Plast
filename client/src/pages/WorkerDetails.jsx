import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Calendar, DollarSign, TrendingUp, CreditCard, Edit2, Trash2 } from 'lucide-react';
import GiveAdvanceModal from '../components/GiveAdvanceModal';
import EditWorkerModal from '../components/EditWorkerModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { workersAPI, productsAPI, productionAPI, advancesAPI } from '../services/api';

const WorkerDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('daily');
    const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
    const [isEditWorkerModalOpen, setIsEditWorkerModalOpen] = useState(false);
    const [isDeleteWorkerDialogOpen, setIsDeleteWorkerDialogOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    // State for data
    const [worker, setWorker] = useState(null);
    const [products, setProducts] = useState([]);
    const [productionHistory, setProductionHistory] = useState([]);
    const [advances, setAdvances] = useState([]);
    const [salary, setSalary] = useState(null);
    const [loading, setLoading] = useState(true);

    // Form state
    const [formData, setFormData] = useState({
        productId: '',
        quantity: '',
        price: '',
        comment: ''
    });

    // Fetch all data on mount
    useEffect(() => {
        fetchAllData();
    }, [id]);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            const [workerData, productsData, productionData, advancesData, salaryData] = await Promise.all([
                workersAPI.getById(id),
                productsAPI.getAll(),
                productionAPI.getAll({ worker_id: id }),
                advancesAPI.getAll({ worker_id: id }),
                advancesAPI.getWorkerSalary(id, {})
            ]);

            setWorker(workerData);
            setProducts(productsData);
            setProductionHistory(productionData);
            setAdvances(advancesData);
            setSalary(salaryData);
        } catch (err) {
            console.error('Error fetching worker data:', err);
            alert('Failed to load worker data. Make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    // Handle product selection to auto-fill price
    const handleProductChange = (e) => {
        const prodId = parseInt(e.target.value);
        const product = products.find(p => p.id === prodId);
        setFormData({
            ...formData,
            productId: prodId,
            price: product ? product.production_price : '',
        });
    };

    const calculateTotal = () => {
        const qty = parseFloat(formData.quantity) || 0;
        const price = parseFloat(formData.price) || 0;
        return qty * price;
    };

    const handleSaveProduction = async (e) => {
        e.preventDefault();

        if (!formData.productId || !formData.quantity || !formData.price) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            await productionAPI.create({
                worker_id: parseInt(id),
                product_id: formData.productId,
                quantity: parseInt(formData.quantity),
                price_per_unit: parseFloat(formData.price),
                date: new Date().toISOString().split('T')[0],
                comment: formData.comment
            });

            // Reset form and refresh data
            setFormData({ productId: '', quantity: '', price: '', comment: '' });
            fetchAllData();
            alert('Production entry saved successfully!');
        } catch (err) {
            alert('Failed to save production entry: ' + err.message);
        }
    };

    const handleGiveAdvance = async (advanceData) => {
        try {
            await advancesAPI.create({
                worker_id: parseInt(id),
                ...advanceData
            });

            fetchAllData();
            alert(`Advance of ${advanceData.amount} UZS recorded successfully!`);
        } catch (err) {
            alert('Failed to record advance: ' + err.message);
        }
    };

    const handleEditWorker = async (updatedWorker) => {
        try {
            await workersAPI.update(id, updatedWorker);
            fetchAllData();
        } catch (err) {
            alert('Failed to update worker: ' + err.message);
        }
    };

    const handleDeleteWorker = async () => {
        try {
            await workersAPI.delete(id);
            navigate('/');
        } catch (err) {
            alert('Failed to delete worker: ' + err.message);
        }
    };

    const handleDeleteProduction = async (entryId) => {
        try {
            await productionAPI.delete(entryId);
            fetchAllData();
        } catch (err) {
            alert('Failed to delete production entry: ' + err.message);
        }
    };

    const handleDeleteAdvance = async (advanceId) => {
        try {
            await advancesAPI.delete(advanceId);
            fetchAllData();
        } catch (err) {
            alert('Failed to delete advance: ' + err.message);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading worker details...</div>
            </div>
        );
    }

    if (!worker) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-red-500">Worker not found</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <GiveAdvanceModal
                isOpen={isAdvanceModalOpen}
                onClose={() => setIsAdvanceModalOpen(false)}
                onSave={handleGiveAdvance}
                maxAmount={salary?.net_payable || 0}
            />

            <EditWorkerModal
                isOpen={isEditWorkerModalOpen}
                onClose={() => setIsEditWorkerModalOpen(false)}
                onSave={handleEditWorker}
                worker={worker}
            />

            <ConfirmDialog
                isOpen={isDeleteWorkerDialogOpen}
                onClose={() => setIsDeleteWorkerDialogOpen(false)}
                onConfirm={handleDeleteWorker}
                title="Delete Worker"
                message={`Are you sure you want to delete ${worker?.full_name}? This will also delete all their production entries and advances.`}
                confirmText="Delete"
                danger={true}
            />

            <ConfirmDialog
                isOpen={deleteTarget?.type === 'production'}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (deleteTarget) handleDeleteProduction(deleteTarget.id);
                    setDeleteTarget(null);
                }}
                title="Delete Production Entry"
                message="Are you sure you want to delete this production entry?"
                confirmText="Delete"
                danger={true}
            />

            <ConfirmDialog
                isOpen={deleteTarget?.type === 'advance'}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (deleteTarget) handleDeleteAdvance(deleteTarget.id);
                    setDeleteTarget(null);
                }}
                title="Delete Advance"
                message="Are you sure you want to delete this advance payment?"
                confirmText="Delete"
                danger={true}
            />

            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowLeft className="w-6 h-6 text-gray-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{worker.full_name}</h1>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${worker.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                            {worker.status}
                        </span>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setIsEditWorkerModalOpen(true)}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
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
                            <p className="text-sm text-gray-500">Total Earnings</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">{(salary?.total_earnings || 0).toLocaleString()}</p>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Production Entries</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">{productionHistory.length}</p>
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
                            <p className="text-xl font-bold text-red-600 mt-1">-{(salary?.total_advances || 0).toLocaleString()}</p>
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
                            <p className="text-2xl font-bold text-blue-700 mt-1">{(salary?.net_payable || 0).toLocaleString()}</p>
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
                        <form className="space-y-4" onSubmit={handleSaveProduction}>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                                <select
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2"
                                    value={formData.productId}
                                    onChange={handleProductChange}
                                    required
                                >
                                    <option value="">Select a product...</option>
                                    {products.map(p => (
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

                            <button type="submit" className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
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
                                    Production Log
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
                                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">Production History</h3>
                                    {productionHistory.length === 0 ? (
                                        <div className="text-center py-8 text-gray-500">No production entries yet.</div>
                                    ) : (
                                        <div className="overflow-hidden ring-1 ring-black ring-opacity-5 rounded-lg">
                                            <table className="min-w-full divide-y divide-gray-300">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900">Date</th>
                                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Product</th>
                                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Qty</th>
                                                        <th className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Total</th>
                                                        <th className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200 bg-white">
                                                    {productionHistory.map((entry) => (
                                                        <tr key={entry.id}>
                                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900">{entry.date}</td>
                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{entry.product_name}</td>
                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{entry.quantity}</td>
                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 text-right font-medium">{entry.total_income.toLocaleString()}</td>
                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-right">
                                                                <button
                                                                    onClick={() => setDeleteTarget({ type: 'production', id: entry.id })}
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
                            )}

                            {activeTab === 'advances' && (
                                <div className="space-y-4">
                                    {advances.length === 0 ? (
                                        <div className="text-center py-8 text-gray-500">No advances taken yet.</div>
                                    ) : (
                                        <div className="overflow-hidden ring-1 ring-black ring-opacity-5 rounded-lg">
                                            <table className="min-w-full divide-y divide-gray-300">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900">Date</th>
                                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Comment</th>
                                                        <th className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Amount</th>
                                                        <th className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200 bg-white">
                                                    {advances.map((adv) => (
                                                        <tr key={adv.id}>
                                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900">{adv.date}</td>
                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{adv.comment}</td>
                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-red-600 text-right font-medium">-{adv.amount.toLocaleString()}</td>
                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-right">
                                                                <button
                                                                    onClick={() => setDeleteTarget({ type: 'advance', id: adv.id })}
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
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WorkerDetails;
