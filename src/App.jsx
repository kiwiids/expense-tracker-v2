import React, { useState, useEffect } from 'react';
import { LogOut, Shield, Moon, Sun } from 'lucide-react';
import Auth from './components/Auth';
import AdminPanel from './components/AdminPanel';
import Dashboard from './components/Dashboard';
import SmartInput from './components/SmartInput';
import TransactionList from './components/TransactionList';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  
  const [transactions, setTransactions] = useState([]);
  const [dashboardTab, setDashboardTab] = useState('expense');
  const [apiError, setApiError] = useState(null);
  const [isAdminView, setIsAdminView] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // dark mode toggle
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // get saved session if they logged in before
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // load their transactions
  useEffect(() => {
    if (!token || isAdminView) return;

    const fetchTransactions = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('http://localhost:5000/api/transactions', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            handleLogout();
            throw new Error('Session expired. Please log in again.');
          }
          throw new Error('Failed to fetch data');
        }
        const data = await response.json();
        setTransactions(data.map(item => ({ ...item, id: item._id || item.id })));
      } catch (err) {
        setApiError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchTransactions();
  }, [token, isAdminView]);

  const handleLogout = async () => {
    try {
      if (token) {
        await fetch('http://localhost:5000/api/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
    } catch (e) {
      console.error('Logout error', e);
    }
    
    setToken(null);
    setUser(null);
    setTransactions([]);
    setIsAdminView(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const handleAddTransaction = async (newTxData) => {
    try {
      const response = await fetch('http://localhost:5000/api/transactions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newTxData)
      });
      if (!response.ok) throw new Error('Failed to save transaction');
      
      const savedTx = await response.json();
      savedTx.id = savedTx._id || savedTx.id; 

      setTransactions([savedTx, ...transactions]);
      setApiError(null);
    } catch (err) {
      setApiError('Error adding transaction. Please try again.');
    }
  };

  const handleUpdateTransaction = async (id, updatedData) => {
    try {
      const response = await fetch(`http://localhost:5000/api/transactions/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedData)
      });
      
      if (!response.ok) throw new Error('Failed to update transaction');
      const updatedTx = await response.json();
      updatedTx.id = updatedTx._id || updatedTx.id;
      
      setTransactions(transactions.map(tx => tx.id === id ? updatedTx : tx));
      setApiError(null);
    } catch (err) {
      setApiError('Error updating transaction. Please check values.');
    }
  };

  const handleDeleteTransaction = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/transactions/${id}`, {
        method: 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedData)
      });
      if (!response.ok) throw new Error('Failed to delete transaction');
      
      setTransactions(transactions.filter(tx => tx.id !== id));
      setApiError(null);
    } catch (err) {
      setApiError('Error deleting transaction.');
    }
  };

  // redirect if not logged in
  if (!token) {
    return (
      <Auth 
        setToken={setToken} 
        setUser={setUser} 
        setIsAdminView={setIsAdminView} 
        darkMode={darkMode} 
        setDarkMode={setDarkMode} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0a0a0a] transition-colors duration-300 font-sans text-slate-900 dark:text-slate-100 pb-12 selection:bg-blue-200">
      
      {apiError && (
        <div className="bg-red-500 text-white text-center py-2 px-4 shadow-md flex justify-center items-center gap-4 sticky top-0 z-[100]">
          <span>{apiError}</span>
          <button onClick={() => setApiError(null)} className="font-bold text-xl hover:text-red-200" aria-label="Dismiss error">&times;</button>
        </div>
      )}

      <header className="w-full px-6 lg:px-12 py-8 flex flex-col sm:flex-row justify-between items-center bg-white/60 dark:bg-black/60 backdrop-blur-xl sticky top-0 z-50 border-b border-slate-200/50 dark:border-neutral-800/50 shadow-sm gap-4">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
          {isAdminView ? 'Admin Dashboard' : 'Personal Finance'}
        </h1>
        <div className="flex items-center gap-2 sm:gap-4">
          <span className="hidden sm:flex items-center text-sm font-medium text-slate-600 dark:text-slate-300 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200/80 dark:border-neutral-800/80 shadow-sm">
            Hi, {user?.username} {user?.role === 'admin' && <span className="ml-1 text-xs text-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-full">Admin</span>}
          </span>
          
          {user?.role === 'admin' && (
            <button 
              onClick={() => setIsAdminView(!isAdminView)}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border shadow-sm ${isAdminView ? 'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-800/50' : 'bg-white text-slate-600 border-slate-200/80 hover:bg-slate-50 dark:bg-neutral-900 dark:text-slate-300 dark:border-neutral-800/80 dark:hover:bg-neutral-800'}`}
            >
              <Shield className="w-4 h-4" /> <span className="hidden sm:inline">{isAdminView ? 'Exit Admin' : 'Admin Panel'}</span>
            </button>
          )}

          <button 
            onClick={() => setDarkMode(!darkMode)} 
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white dark:bg-neutral-900 shadow-sm border border-slate-200/80 dark:border-neutral-800/80 hover:bg-slate-50 dark:hover:bg-neutral-800 transition-all duration-300 active:scale-95"
            title="Toggle Theme"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-blue-400" />}
          </button>
          
          <button 
            onClick={handleLogout}
            className="w-10 h-10 rounded-full bg-white text-slate-500 hover:text-red-500 hover:bg-red-50 dark:bg-neutral-900 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-900/20 flex items-center justify-center border border-slate-200/80 dark:border-neutral-800/80 transition-all duration-300 shadow-sm active:scale-95"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8 mt-8">
        
        {isAdminView ? (
          <AdminPanel token={token} user={user} setIsAdminView={setIsAdminView} />
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <SmartInput onAddTransaction={handleAddTransaction} />
            
            <Dashboard 
              transactions={transactions} 
              dashboardTab={dashboardTab} 
              setDashboardTab={setDashboardTab} 
            />
            
            {isLoading ? (
              <div className="text-center py-12 text-slate-500 animate-pulse">Loading activity...</div>
            ) : (
              <TransactionList 
                transactions={transactions} 
                dashboardTab={dashboardTab} 
                onUpdate={handleUpdateTransaction}
                onDelete={handleDeleteTransaction}
              />
            )}
          </div>
        )}

      </main>
    </div>
  );
}