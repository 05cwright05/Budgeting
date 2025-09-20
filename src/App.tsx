import { useState, useEffect } from 'react';
import type { BudgetData, TabType, Transaction } from './types';
import { loadData, saveData } from './utils/storage';
import DataEntry from './components/DataEntry';
import DataAnalysis from './components/DataAnalysis';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('entry');
  const [data, setData] = useState<BudgetData>(() => loadData());

  // Save data whenever it changes
  useEffect(() => {
    saveData(data);
  }, [data]);

  const addTransaction = (transaction: Transaction) => {
    setData(prev => ({
      ...prev,
      transactions: [...prev.transactions, transaction]
    }));
  };

  const addTag = (name: string) => {
    const newTag = {
      id: Date.now().toString(),
      name: name.toLowerCase()
    };
    
    setData(prev => ({
      ...prev,
      tags: [...prev.tags, newTag]
    }));
    
    return newTag;
  };

  const deleteTransaction = (transactionId: string) => {
    setData(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== transactionId)
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Budget Tracker</h1>
          
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('entry')}
                className={`py-2 px-1 border-b-2 font-medium text-sm cursor-pointer ${
                  activeTab === 'entry'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Data Entry
              </button>
              <button
                onClick={() => setActiveTab('analysis')}
                className={`py-2 px-1 border-b-2 font-medium text-sm cursor-pointer ${
                  activeTab === 'analysis'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Analysis
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {activeTab === 'entry' ? (
            <DataEntry 
              tags={data.tags}
              onAddTransaction={addTransaction}
              onAddTag={addTag}
            />
          ) : (
            <DataAnalysis 
              transactions={data.transactions}
              tags={data.tags}
              onDeleteTransaction={deleteTransaction}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;