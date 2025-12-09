import React, { useState } from 'react';
import Modal from './Modal';

const GiveAdvanceModal = ({ isOpen, onClose, onSave, maxAmount }) => {
    const [amount, setAmount] = useState('');
    const [comment, setComment] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ amount: parseFloat(amount), comment, date: new Date().toISOString().split('T')[0] });
        setAmount('');
        setComment('');
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Give Advance Payment">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-3 bg-blue-50 text-blue-700 text-sm rounded-lg mb-4">
                    Current Net Payable: <strong>{maxAmount?.toLocaleString()} UZS</strong>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Amount (UZS)</label>
                    <input
                        type="number"
                        required
                        className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="e.g. 50000"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reason / Comment</label>
                    <textarea
                        className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2"
                        rows="2"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="e.g. Lunch money"
                    ></textarea>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-sm"
                    >
                        Confirm Advance
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export default GiveAdvanceModal;
