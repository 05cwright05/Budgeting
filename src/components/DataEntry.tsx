import { useState } from 'react';
import type { Transaction, Tag } from '../types';
import { generateId } from '../utils/storage';
import TagSelector from './TagSelector';

interface DataEntryProps {
  tags: Tag[];
  onAddTransaction: (transaction: Transaction) => void;
  onAddTag: (name: string) => Tag;
}

const DataEntry: React.FC<DataEntryProps> = ({ tags, onAddTransaction, onAddTag }) => {
  const [transactionName, setTransactionName] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [date, setDate] = useState(() => {
    // Default to today's date in YYYY-MM-DD format for date input
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!transactionName.trim() || !amount.trim()) {
      alert('Please fill in all fields');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Please enter a valid positive amount');
      return;
    }

    const now = new Date().toISOString();
    const selectedDate = new Date(date).toISOString();
    const transaction: Transaction = {
      id: generateId(),
      name: transactionName.trim(),
      amount: parsedAmount,
      tags: selectedTags,
      date: selectedDate,
      createdAt: now,
    };

    onAddTransaction(transaction);
    
    // Reset form
    setTransactionName('');
    setAmount('');
    setSelectedTags([]);
    // Reset date to today
    const today = new Date();
    setDate(today.toISOString().split('T')[0]);
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Add New Transaction</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Transaction Name */}
        <div>
          <label htmlFor="transaction-name" className="block text-sm font-medium text-gray-700 mb-2">
            Transaction Name
          </label>
          <input
            type="text"
            id="transaction-name"
            value={transactionName}
            onChange={(e) => setTransactionName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter transaction description"
          />
        </div>

        {/* Amount */}
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
            Amount ($)
          </label>
          <input
            type="number"
            id="amount"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="0.00"
          />
        </div>

        {/* Date */}
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
            Date
          </label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categories
          </label>
          <TagSelector
            tags={tags}
            selectedTags={selectedTags}
            onTagsChange={setSelectedTags}
            onAddTag={onAddTag}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          Add Transaction
        </button>
      </form>

      {/* Recent Transactions Summary */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Quick Stats</h3>
        <p className="text-xs text-gray-600">
          Add transactions to see your spending patterns and analytics in the Analysis tab.
        </p>
      </div>
    </div>
  );
};

export default DataEntry;
