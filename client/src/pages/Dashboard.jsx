import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Plus, User, ChevronRight, Trash2 } from 'lucide-react';
import AddWorkerModal from '../components/AddWorkerModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { workersAPI } from '../services/api';

const Dashboard = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    // Fetch workers on mount
    useEffect(() => {
        fetchWorkers();
    }, []);

    const fetchWorkers = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await workersAPI.getAll();
            setWorkers(data);
        } catch (err) {
            setError('Failed to load workers. Make sure the backend server is running.');
            console.error('Error fetching workers:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredWorkers = workers.filter(worker =>
        worker.full_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddWorker = async (newWorker) => {
        try {
            await workersAPI.create(newWorker);
            fetchWorkers(); // Refresh the list
        } catch (err) {
            alert('Failed to add worker: ' + err.message);
        }
    };

    const handleDeleteWorker = async () => {
        if (!deleteTarget) return;
        try {
            await workersAPI.delete(deleteTarget.id);
            fetchWorkers(); // Refresh the list
            setDeleteTarget(null); // Close the confirmation dialog
        } catch (err) {
            alert('Failed to delete worker: ' + err.message);
        }
    };

    const totalWorkers = workers.length;
    const todayProduction = workers.reduce((sum, w) => sum + (w.today_prod || 0), 0);
    const totalPending = workers.reduce((sum, w) => sum + (w.balance || 0), 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Workers</h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage your production team</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add New Worker
                </button>
            </div>

            <AddWorkerModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSave={handleAddWorker}
            />

            <ConfirmDialog
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    handleDeleteWorker();
                    setDeleteTarget(null);
                }}
                title="Delete Worker"
                message={`Are you sure you want to delete ${deleteTarget?.full_name}? This will also delete all their production entries and advances.`}
                confirmText="Delete"
                danger={true}
            />

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Workers</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">{totalWorkers}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-500">Production Today</p>
                    <p className="text-3xl font-bold text-green-600 mt-2">
                        {todayProduction} <span className="text-sm text-gray-400 font-normal">units</span>
                    </p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm font-medium text-gray-500">Total Pending Salary</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">
                        {totalPending.toLocaleString()} <span className="text-sm text-gray-400 font-normal">UZS</span>
                    </p>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Workers List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search workers..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-gray-500">
                        Loading workers...
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-500 text-sm uppercase">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Name</th>
                                    <th className="px-6 py-3 font-medium">Status</th>
                                    <th className="px-6 py-3 font-medium">Balance</th>
                                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredWorkers.map((worker) => (
                                    <tr key={worker.id} className="hover:bg-gray-50 transition-colors group cursor-pointer">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 mr-3">
                                                    <User className="w-5 h-5" />
                                                </div>
                                                <span className="font-medium text-gray-900">{worker.full_name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline - flex items - center px - 2.5 py - 0.5 rounded - full text - xs font - medium ${worker.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                } `}>
                                                {worker.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-gray-900">
                                            {(worker.balance || 0).toLocaleString()} UZS
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link to={`/worker/${worker.id}`} className="text-blue-600 hover:text-blue-800 font-medium inline-flex items-center">
                                                    View <ChevronRight className="w-4 h-4 ml-1" />
                                                </Link>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDeleteTarget(worker);
                                                    }}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {!loading && filteredWorkers.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        No workers found.
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
