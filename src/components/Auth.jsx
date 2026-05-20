import React, { useState } from 'react';
import { Moon, Sun, Eye, EyeOff } from 'lucide-react';

export default function Auth({ setToken, setUser, setIsAdminView, darkMode, setDarkMode }) {
  const [isLoginView, setIsLoginView] = useState(true);
  const [authForm, setAuthForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    setIsLoading(true);
    
    const endpoint = isLoginView ? 'login' : 'register';
    
    try {
      const response = await fetch(`http://localhost:5000/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }
      
      if (isLoginView) {
        setToken(data.token);
        setUser(data.user);
        setIsAdminView(false);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
      } else {
        setIsLoginView(true);
        setAuthForm({ username: '', password: '' });
        setShowPassword(false);
        alert('Account created successfully! Please sign in.');
      }
    } catch (err) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-black transition-colors duration-300 font-sans text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 relative">
      <button 
        onClick={() => setDarkMode(!darkMode)} 
        className="absolute top-6 right-6 w-10 h-10 rounded-full flex items-center justify-center bg-white dark:bg-neutral-900 shadow-sm border border-slate-200 dark:border-neutral-800 hover:bg-slate-50 dark:hover:bg-neutral-800 transition-colors"
        aria-label="Toggle dark mode"
      >
        {darkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-blue-400" />}
      </button>

      <div className="bg-white dark:bg-black rounded-[32px] p-8 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] w-full max-w-md border border-slate-50 dark:border-neutral-800 animate-in fade-in zoom-in-95 duration-300">
        <h2 className="text-3xl font-bold mb-8 text-center tracking-tight">
          {isLoginView ? 'Sign In' : 'Create Account'}
        </h2>

        {apiError && (
          <div className="bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400 p-4 rounded-2xl mb-6 text-sm text-center font-medium border border-red-100 dark:border-red-900 animate-in fade-in slide-in-from-top-2">
            {apiError}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-5">
          <div>
            <input
              type="text"
              required
              placeholder="Username"
              className="w-full py-4 px-6 bg-[#F5F5F7] dark:bg-neutral-900 border border-transparent dark:border-neutral-800 rounded-full text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-black transition-all duration-300"
              value={authForm.username}
              onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
            />
          </div>
          <div className="relative flex items-center">
            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="Password"
              className="w-full py-4 pl-6 pr-12 bg-[#F5F5F7] dark:bg-neutral-900 border border-transparent dark:border-neutral-800 rounded-full text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-black transition-all duration-300"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 focus:outline-none"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-lg font-semibold py-4 rounded-full transition-colors shadow-sm block mt-2"
          >
            {isLoading ? 'Processing...' : (isLoginView ? 'Sign In' : 'Register')}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={() => {
              setIsLoginView(!isLoginView);
              setApiError(null);
              setAuthForm({ username: '', password: '' });
              setShowPassword(false);
            }}
            className="text-sm text-slate-500 hover:text-blue-500 dark:text-slate-400 dark:hover:text-blue-400 font-medium transition-colors"
          >
            {isLoginView ? "Don't have an account? Register" : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}
