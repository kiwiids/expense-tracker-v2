import React, { useState, useEffect } from 'react';
import { Search, Check, Utensils, Car, ShoppingBag, Wallet, DollarSign } from 'lucide-react';

const CATEGORY_MAP = {
  'Food & Dining': { icon: Utensils, color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  'Transport': { icon: Car, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  'Shopping': { icon: ShoppingBag, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  'Income': { icon: Wallet, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' },
  'Other': { icon: DollarSign, color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-neutral-800' }
};

export default function SmartInput({ onAddTransaction }) {
  const [inputText, setInputText] = useState('');
  const [parsedPreview, setParsedPreview] = useState(null);

  // figure out amount and category from user input
  useEffect(() => {
    if (!inputText.trim()) {
      setParsedPreview(null);
      return;
    }

    let amount = 0;
    let category = 'Other';
    let type = 'expense';

    // Extract Amount
    const amountMatch = inputText.match(/\$?\d+(\.\d{1,2})?/);
    if (amountMatch) {
      amount = parseFloat(amountMatch[0].replace('$', ''));
    }

    // Extract Category keywords
    const lowerText = inputText.toLowerCase();
    if (/(lunch|dinner|coffee|food|mcdonalds|cafe|restaurant|burger)/.test(lowerText)) category = 'Food & Dining';
    else if (/(uber|gas|train|bus|transport|shell|petrol)/.test(lowerText)) category = 'Transport';
    else if (/(apple|amazon|store|clothes|shoes|electronics)/.test(lowerText)) category = 'Shopping';
    else if (/(salary|pay|income|freelance|sold|earned|made|money)/.test(lowerText)) {
      category = 'Income';
      type = 'income';
    }

    // Extract Description (clean up noise words)
    let desc = inputText;
    if (amountMatch) desc = desc.replace(amountMatch[0], '').trim();
    
    // Remove common prefixes and time words
    desc = desc.replace(/^(for|on|at)\s+/i, '').trim(); 
    desc = desc.replace(/\b(today|yesterday|tomorrow|tonight|this morning|this afternoon)\b/gi, '').trim();
    // clean up any resulting double spaces
    desc = desc.replace(/\s+/g, ' ').trim();

    if (!desc) desc = category; 

    setParsedPreview({ amount, category, description: desc, type });
  }, [inputText]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!parsedPreview || parsedPreview.amount <= 0) return;
    
    onAddTransaction({
      description: parsedPreview.description || parsedPreview.category,
      amount: parsedPreview.amount,
      category: parsedPreview.category,
      type: parsedPreview.type,
      date: new Date().toISOString()
    });
    
    setInputText('');
    setParsedPreview(null);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <section className="relative">
      <form onSubmit={handleSubmit} className="relative z-10">
        <div className="relative flex items-center shadow-[0_8px_30px_rgb(0,0,0,0.06)] rounded-full bg-white dark:bg-neutral-900 border border-slate-100 dark:border-neutral-800 transition-all duration-300 focus-within:shadow-[0_8px_30px_rgb(59,130,246,0.15)] focus-within:ring-2 ring-blue-500 ring-offset-2 ring-offset-[#F5F5F7] dark:ring-offset-black">
          <Search className="absolute left-4 sm:left-6 text-slate-400 w-4 h-4 sm:w-5 sm:h-5" />
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="e.g., $15 for lunch"
            className="w-full py-4 sm:py-5 pl-11 sm:pl-14 pr-[84px] sm:pr-24 bg-transparent outline-none text-base sm:text-lg rounded-full text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
          />
          <button 
            type="submit"
            disabled={!parsedPreview || parsedPreview.amount <= 0}
            className="absolute right-2 sm:right-3 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-200 dark:disabled:bg-neutral-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-white p-2 sm:p-2.5 rounded-full transition-colors flex items-center gap-1 text-xs sm:text-sm font-medium pr-3 sm:pr-4"
          >
            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </form>

      {/* preview card wrapper */}
      <div 
        className="grid transition-[grid-template-rows] duration-300 ease-in-out" 
        style={{ gridTemplateRows: inputText ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div className={`mt-4 mx-2 sm:mx-4 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md border border-slate-100 dark:border-neutral-800 shadow-lg rounded-2xl p-3 sm:p-4 transition-all duration-300 origin-top flex items-center justify-between gap-2 ${inputText ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
            {parsedPreview && (
              <>
                <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-full flex items-center justify-center ${CATEGORY_MAP[parsedPreview.category].bg} ${CATEGORY_MAP[parsedPreview.category].color}`}>
                    {React.createElement(CATEGORY_MAP[parsedPreview.category].icon, { className: "w-5 h-5 sm:w-6 sm:h-6" })}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">Parsing</p>
                    <p className="font-medium text-slate-900 dark:text-slate-100 capitalize text-sm sm:text-lg truncate max-w-[120px] sm:max-w-xs">
                      {parsedPreview.description || '...'}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  {parsedPreview.amount > 0 ? (
                    <>
                      <p className={`text-lg sm:text-xl font-bold ${parsedPreview.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'}`}>
                        {parsedPreview.type === 'income' ? '+' : ''}{formatCurrency(parsedPreview.amount)}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{parsedPreview.category}</p>
                    </>
                  ) : (
                    <p className="text-sm font-medium text-amber-500 dark:text-amber-400">Wait, how much?</p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
