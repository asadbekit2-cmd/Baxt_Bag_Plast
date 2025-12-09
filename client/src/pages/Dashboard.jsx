import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, User, ChevronRight } from 'lucide-react';

import AddWorkerModal from '../components/AddWorkerModal';

// Mock Data
const MOCK_WORKERS = [
    { id: 1, name: 'Azizbek T.', status: 'active', todayProd: 120, balance: 450000 },
    { id: 2, name: 'Sardor M.', status: 'active', todayProd: 85, balance: 320000 },
    { id: 3, name: 'Malika K.', status: 'inactive', todayProd: 0, balance: 0 },
    { id: 4, name: 'Jamshid A.', status: 'active', todayProd: 150, balance: 550000 },
];

const Dashboard = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const filteredWorkers = MOCK_WORKERS.filter(worker =>
        worker.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddWorker = (newWorker) => {
        console.log('Adding worker:', newWorker);
        // In real app, this would call API
        alert(`Added worker: ${newWorker.name}`);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Workers</h1>
                    <p className="text-gray-500">Manage your production team</p>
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

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm font-medium text-gray-500">Total Workers</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{MOCK_WORKERS.length}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm font-medium text-gray-500">Production Today</p>
                    <p className="text-3xl font-bold text-green-600 mt-2">
                        {MOCK_WORKERS.reduce((acc, w) => acc + w.todayProd, 0)} <span className="text-sm text-gray-400 font-normal">units</span>
                    </p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm font-medium text-gray-500">Total Pending Salary</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">
                        {(MOCK_WORKERS.reduce((acc, w) => acc + w.balance, 0)).toLocaleString()} <span className="text-sm text-gray-400 font-normal">UZS</span>
                    </p>
                </div>
            </div>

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

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-sm uppercase">
                            <tr>
                                <th className="px-6 py-3 font-medium">Name</th>
                                <th className="px-6 py-3 font-medium">Status</th>
                                <th className="px-6 py-3 font-medium">Today's Prod.</th>
                                <th className="px-6 py-3 font-medium">Balance</th>
                                <th className="px-6 py-3 font-medium text-right">Action</th>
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
                                            <span className="font-medium text-gray-900">{worker.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${worker.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {worker.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 font-medium">
                                        {worker.todayProd}
                                    </td>
                                    <td className="px-6 py-4 font-bold text-gray-900">
                                        {worker.balance.toLocaleString()} UZS
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Link to={`/worker/${worker.id}`} className="text-blue-600 hover:text-blue-800 font-medium inline-flex items-center">
                                            View <ChevronRight className="w-4 h-4 ml-1" />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredWorkers.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        No workers found.
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
