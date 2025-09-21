import { useState, useMemo } from 'react';
import type { Transaction, Tag } from '../types';
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DataAnalysisProps {
  transactions: Transaction[];
  tags: Tag[];
  onDeleteTransaction: (id: string) => void;
}

type TimeFilter = 'all' | 'week' | 'month' | 'quarter' | 'year';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C'];

const DataAnalysis: React.FC<DataAnalysisProps> = ({ transactions, tags, onDeleteTransaction }) => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('month');
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; transaction: Transaction | null }>({
    show: false,
    transaction: null
  });
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    let cutoffDate = new Date();

    switch (timeFilter) {
      case 'week':
        cutoffDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        cutoffDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        cutoffDate.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        cutoffDate = new Date(0); // All time
    }

    return transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      const isInTimeRange = transactionDate >= cutoffDate;
      
      if (selectedCategories.length === 0) {
        return isInTimeRange;
      }
      
      return isInTimeRange && transaction.tags.some(tag => selectedCategories.includes(tag));
    });
  }, [transactions, selectedCategories, timeFilter]);

  const chartData = useMemo(() => {
    const categoryTotals = new Map<string, { amount: number; count: number }>();

    filteredTransactions.forEach(transaction => {
      transaction.tags.forEach(tagName => {
        const current = categoryTotals.get(tagName) || { amount: 0, count: 0 };
        categoryTotals.set(tagName, {
          amount: current.amount + transaction.amount,
          count: current.count + 1
        });
      });
    });

    return Array.from(categoryTotals.entries()).map(([category, data]) => ({
      category,
      amount: Math.round(data.amount * 100) / 100,
      count: data.count
    })).sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions]);

  const totalSpent = useMemo(() => {
    return filteredTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  }, [filteredTransactions]);

  const weeklyData = useMemo(() => {
    const weeklyTotals = new Map<string, number>();
    
    filteredTransactions.forEach(transaction => {
      const date = new Date(transaction.date);
      // Get Monday of the week (week start)
      const monday = new Date(date);
      const dayOfWeek = date.getDay();
      const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Handle Sunday (0) and other days
      monday.setDate(date.getDate() + daysToMonday);
      
      const weekKey = monday.toISOString().split('T')[0]; // YYYY-MM-DD format
      const current = weeklyTotals.get(weekKey) || 0;
      weeklyTotals.set(weekKey, current + transaction.amount);
    });

    return Array.from(weeklyTotals.entries())
      .map(([week, amount]) => ({
        week,
        amount: Math.round(amount * 100) / 100,
        weekLabel: new Date(week).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }))
      .sort((a, b) => a.week.localeCompare(b.week));
  }, [filteredTransactions]);

  const dailyData = useMemo(() => {
    if (!selectedWeek) return [];
    
    const weekStart = new Date(selectedWeek);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    
    const dailyTotals = new Map<string, number>();
    
    // Initialize all days of the week with 0
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      const dayKey = day.toISOString().split('T')[0];
      dailyTotals.set(dayKey, 0);
    }
    
    filteredTransactions.forEach(transaction => {
      const transactionDate = new Date(transaction.date);
      if (transactionDate >= weekStart && transactionDate <= weekEnd) {
        const dayKey = transactionDate.toISOString().split('T')[0];
        const current = dailyTotals.get(dayKey) || 0;
        dailyTotals.set(dayKey, current + transaction.amount);
      }
    });

    return Array.from(dailyTotals.entries())
      .map(([day, amount]) => ({
        day,
        amount: Math.round(amount * 100) / 100,
        dayLabel: new Date(day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [filteredTransactions, selectedWeek]);

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleDeleteClick = (transaction: Transaction) => {
    setDeleteConfirm({ show: true, transaction });
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirm.transaction) {
      onDeleteTransaction(deleteConfirm.transaction.id);
      setDeleteConfirm({ show: false, transaction: null });
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm({ show: false, transaction: null });
  };

  const handleWeekClick = (data: any) => {
    if (data && data.week) {
      setSelectedWeek(selectedWeek === data.week ? null : data.week);
    }
  };

  const timeFilterOptions = [
    { value: 'week' as TimeFilter, label: 'Last Week' },
    { value: 'month' as TimeFilter, label: 'Last Month' },
    { value: 'quarter' as TimeFilter, label: 'Last 3 Months' },
    { value: 'year' as TimeFilter, label: 'Last Year' },
    { value: 'all' as TimeFilter, label: 'All Time' },
  ];

  if (transactions.length === 0) {
    return (
      <div className="p-6 text-center">
        <div className="text-gray-500 text-lg mb-4">No transactions yet</div>
        <p className="text-gray-400">Add some transactions in the Data Entry tab to see your spending analysis.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Spending Analysis</h2>
      
      {/* Filters */}
      <div className="mb-6 space-y-4">
        {/* Time Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Time Period</label>
          <div className="flex flex-wrap gap-2">
            {timeFilterOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setTimeFilter(option.value)}
                className={`px-3 py-1 rounded-full text-sm font-medium cursor-pointer ${
                  timeFilter === option.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categories {selectedCategories.length > 0 && `(${selectedCategories.length} selected)`}
          </label>
          <div className="flex flex-wrap gap-2">
            {tags.map(tag => (
              <button
                key={tag.id}
                onClick={() => handleCategoryToggle(tag.name)}
                className={`px-3 py-1 rounded-full text-sm font-medium cursor-pointer ${
                  selectedCategories.includes(tag.name)
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {tag.name}
              </button>
            ))}
            {selectedCategories.length > 0 && (
              <button
                onClick={() => setSelectedCategories([])}
                className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200 cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-blue-900">${totalSpent.toFixed(2)}</div>
          <div className="text-blue-700 text-sm">Total Spent</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-green-900">{filteredTransactions.length}</div>
          <div className="text-green-700 text-sm">Transactions</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-purple-900">
            ${filteredTransactions.length > 0 ? (totalSpent / filteredTransactions.length).toFixed(2) : '0.00'}
          </div>
          <div className="text-purple-700 text-sm">Avg per Transaction</div>
        </div>
      </div>

      {/* Weekly Trend Chart */}
      {weeklyData.length > 0 && (
        <div className="mb-8">
          <div className="bg-white p-6 border rounded-lg">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Weekly Spending Trend 
              <span className="text-sm text-gray-500 ml-2">(Click on a week to see daily breakdown)</span>
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="weekLabel" 
                  tick={{ fontSize: 12 }}
                />
                <YAxis />
                <Tooltip 
                  formatter={(value) => [`$${value}`, 'Amount']}
                  labelFormatter={(label) => `Week of ${label}`}
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#2563eb" 
                  strokeWidth={3}
                  dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, onClick: handleWeekClick }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          {/* Daily Breakdown */}
          {selectedWeek && (
            <div className="mt-4 bg-white p-6 border rounded-lg">
              <h4 className="text-md font-medium text-gray-900 mb-4">
                Daily Breakdown - Week of {new Date(selectedWeek).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                <button 
                  onClick={() => setSelectedWeek(null)}
                  className="ml-3 text-sm text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  (Close)
                </button>
              </h4>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="dayLabel" 
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
                  <Bar dataKey="amount" fill="#059669" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {chartData.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pie Chart */}
          <div className="bg-white p-4 border rounded-lg">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Spending by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry: any) => `${entry.category} ${(entry.percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="amount"
                >
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div className="bg-white p-4 border rounded-lg">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Amount by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
                <Legend />
                <Bar dataKey="amount" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="text-center text-gray-500 mt-8">
          <p>No data available for the selected filters.</p>
          <p className="text-sm mt-2">Try adjusting your time period or category selection.</p>
        </div>
      )}

      {/* Transaction List */}
      {filteredTransactions.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Transactions</h3>
          <div className="bg-white border rounded-lg overflow-hidden">
            <div className="max-h-64 overflow-y-auto">
              {filteredTransactions
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 10)
                .map(transaction => (
                  <div key={transaction.id} className="px-4 py-3 border-b border-gray-200 last:border-b-0">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{transaction.name}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(transaction.date).toLocaleDateString()}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {transaction.tags.map(tag => (
                            <span key={tag} className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-lg font-semibold text-gray-900">
                          ${transaction.amount.toFixed(2)}
                        </div>
                        <button
                          onClick={() => handleDeleteClick(transaction)}
                          className="text-red-500 hover:text-red-700 cursor-pointer p-1"
                          title="Delete transaction"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Delete Transaction</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{deleteConfirm.transaction?.name}"? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleDeleteCancel}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataAnalysis;
