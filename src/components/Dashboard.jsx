import React, { useMemo } from 'react';

export default function Dashboard({ transactions, dashboardTab, setDashboardTab }) {
  // calculate totals for the current month
  const totals = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let expense = 0;
    let income = 0;

    transactions.forEach(t => {
      const txDate = new Date(t.date);
      if (txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear) {
        if (t.type === 'expense') expense += t.amount;
        if (t.type === 'income') income += t.amount;
      }
    });

    return { expense, income, balance: income - expense };
  }, [transactions]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  // Generate real data for the bar chart (last 7 days of the selected tab)
  const chartData = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0); // start of today
    
    // Create an array of 7 days (day 0 is 6 days ago, day 6 is today)
    const days = Array(7).fill(0);
    
    transactions.forEach(t => {
      if (t.type === dashboardTab) {
        const txDate = new Date(t.date);
        txDate.setHours(0, 0, 0, 0);
        const diffTime = now - txDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays >= 0 && diffDays < 7) {
          // index 6 is today, index 0 is 6 days ago
          days[6 - diffDays] += t.amount;
        }
      }
    });

    // Normalize heights to a percentage (0-100)
    const maxVal = Math.max(...days, 1); // avoid division by zero
    return days.map(val => (val / maxVal) * 100);
  }, [transactions, dashboardTab]);

  return (
    <section className="bg-white/80 dark:bg-black/80 backdrop-blur-md rounded-[32px] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-8 border border-slate-100 dark:border-neutral-800 transition-all">
      <div className="w-full md:w-auto">
        <div className="flex gap-4 mb-2">
          <button 
            onClick={() => setDashboardTab('expense')}
            className={`text-sm font-semibold uppercase tracking-wider transition-colors ${dashboardTab === 'expense' ? 'text-blue-500' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
          >
            Monthly Expenses
          </button>
          <button 
            onClick={() => setDashboardTab('income')}
            className={`text-sm font-semibold uppercase tracking-wider transition-colors ${dashboardTab === 'income' ? 'text-green-500' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
          >
            Incomes
          </button>
        </div>
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white break-all">
          {formatCurrency(dashboardTab === 'expense' ? totals.expense : totals.income)}
        </h2>
        <div className="mt-4 inline-block bg-slate-100 dark:bg-neutral-900 text-slate-700 dark:text-slate-300 text-sm font-medium px-3 py-1 rounded-full border border-slate-200 dark:border-neutral-800">
          Monthly Balance: <span className={totals.balance >= 0 ? "text-green-600 dark:text-green-400" : "text-red-500 dark:text-red-400"}>{formatCurrency(totals.balance)}</span>
        </div>
      </div>
      
      {/* Real Bar Chart (Last 7 Days) */}
      <div className="flex flex-col items-end gap-2 w-full md:w-48 mt-4 md:mt-0">
        <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 text-right">
          Last 7 Days Activity
        </div>
        <div className="flex items-end gap-1.5 sm:gap-2 h-20 sm:h-24 w-full justify-between">
          {chartData.map((val, i) => (
            <div 
              key={i} 
              className={`flex-1 rounded-t-lg transition-all duration-700 ${dashboardTab === 'expense' ? 'bg-blue-500 dark:bg-blue-600' : 'bg-green-500 dark:bg-green-600'}`}
              style={{ height: `${Math.max(val, 5)}%`, opacity: val > 0 ? 1 : 0.2 }}
              title={i === 6 ? 'Today' : `${6 - i} days ago`}
            ></div>
          ))}
        </div>
      </div>
    </section>
  );
}
