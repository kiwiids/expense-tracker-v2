import React, { useState } from 'react';
import { Search, Trash2, Edit2, Check, X, Utensils, Car, ShoppingBag, Wallet, DollarSign } from 'lucide-react';

const CATEGORY_MAP = {
  'Food & Dining': { icon: Utensils, color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  'Transport': { icon: Car, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  'Shopping': { icon: ShoppingBag, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  'Income': { icon: Wallet, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' },
  'Other': { icon: DollarSign, color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-neutral-800' }
};

export default function TransactionList({ transactions, dashboardTab, onUpdate, onDelete }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ description: '', amount: 0, category: '', date: '', type: '' });

  const filteredTransactions = transactions.filter(tx => {
    const matchesTab = tx.type === dashboardTab;
    const matchesSearch = tx.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tx.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const startEdit = (tx) => {
    setEditingId(tx.id);
    // Format date for datetime-local input (YYYY-MM-DDThh:mm)
    const localDate = new Date(tx.date);
    // adjust for timezone offset
    const tzOffset = localDate.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(localDate - tzOffset)).toISOString().slice(0, 16);
    
    setEditForm({ 
      description: tx.description, 
      amount: tx.amount, 
      category: tx.category,
      date: localISOTime,
      type: tx.type
    });
  };

  const handleSaveEdit = async (id) => {
    // Send back the selected local date as ISO string
    const isoDate = new Date(editForm.date).toISOString();
    await onUpdate(id, { ...editForm, date: isoDate });
    setEditingId(null);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      onDelete(id);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <section>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-2">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Recent Activity</h3>
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search activity..."
            className="w-full sm:w-64 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-full py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-blue-500 dark:focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-white transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-black rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-slate-50 dark:border-neutral-800">
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center text-slate-400 dark:text-neutral-500">
            {searchQuery ? 'No matching activity found.' : `No ${dashboardTab}s yet.`}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-neutral-800">
            {filteredTransactions.map((tx) => (
              <li key={tx.id} className="p-4 sm:p-6 hover:bg-slate-50 dark:hover:bg-neutral-900/50 transition-colors group">
                {editingId === tx.id ? (
                  // inline edit form
                  <div className="flex flex-col md:flex-row items-center gap-3 sm:gap-4 bg-blue-50/50 dark:bg-blue-950/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/50 animate-in fade-in zoom-in-95">
                    <div className="flex-1 w-full space-y-3">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input 
                          value={editForm.description} 
                          onChange={e => setEditForm({...editForm, description: e.target.value})}
                          className="flex-1 bg-white dark:bg-black border border-slate-200 dark:border-neutral-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full text-slate-900 dark:text-white"
                          placeholder="Description"
                        />
                        <select 
                          value={editForm.category}
                          onChange={e => {
                            const cat = e.target.value;
                            const newType = cat === 'Income' ? 'income' : 'expense';
                            setEditForm({...editForm, category: cat, type: newType});
                          }}
                          className="bg-white dark:bg-black border border-slate-200 dark:border-neutral-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto text-slate-900 dark:text-white"
                        >
                          {Object.keys(CATEGORY_MAP).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input 
                          type="number"
                          value={editForm.amount} 
                          onChange={e => setEditForm({...editForm, amount: parseFloat(e.target.value) || 0})}
                          className="w-full sm:w-32 bg-white dark:bg-black border border-slate-200 dark:border-neutral-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                        />
                        <input 
                          type="datetime-local"
                          value={editForm.date}
                          onChange={e => setEditForm({...editForm, date: e.target.value})}
                          className="flex-1 bg-white dark:bg-black border border-slate-200 dark:border-neutral-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    
                    <div className="flex gap-2 w-full md:w-auto justify-end md:ml-4 shrink-0">
                      <button onClick={() => handleSaveEdit(tx.id)} className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 font-medium transition-colors"><Check className="w-4 h-4" /></button>
                      <button onClick={() => setEditingId(null)} className="bg-slate-200 dark:bg-neutral-800 text-slate-600 dark:text-neutral-300 px-4 py-2 rounded-lg hover:bg-slate-300 dark:hover:bg-neutral-700 transition-colors"><X className="w-4 h-4" /></button>
                    </div>
                  </div>
                ) : (
                  // normal row
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <div className={`w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-full flex items-center justify-center ${CATEGORY_MAP[tx.category]?.bg || CATEGORY_MAP['Other'].bg} ${CATEGORY_MAP[tx.category]?.color || CATEGORY_MAP['Other'].color}`}>
                        {React.createElement(CATEGORY_MAP[tx.category]?.icon || CATEGORY_MAP['Other'].icon, { className: "w-5 h-5 sm:w-6 sm:h-6" })}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 capitalize truncate text-sm sm:text-base">{tx.description}</p>
                        <p className="text-xs sm:text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {tx.category} • {formatDate(tx.date)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 ml-[3.25rem] sm:ml-0">
                      <p className={`font-bold text-base sm:text-lg whitespace-nowrap ${tx.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-slate-900 dark:text-slate-100'}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </p>
                      
                      <div className="flex opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity gap-1 sm:gap-2 shrink-0">
                        <button onClick={() => startEdit(tx)} className="p-1.5 sm:p-2 text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full transition-colors" title="Edit">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(tx.id)} className="p-1.5 sm:p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-full transition-colors" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
