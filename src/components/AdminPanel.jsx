import React, { useState, useEffect } from 'react';
import { Shield, Users, Activity, Trash2 } from 'lucide-react';

export default function AdminPanel({ token, user, setIsAdminView }) {
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminActivities, setAdminActivities] = useState([]);
  const [apiError, setApiError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token && user?.role === 'admin') {
      const fetchAdminData = async () => {
        setIsLoading(true);
        try {
          const userRes = await fetch('http://localhost:5000/api/admin/users', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (userRes.ok) setAdminUsers(await userRes.json());
          
          const actRes = await fetch('http://localhost:5000/api/admin/activities', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (actRes.ok) setAdminActivities(await actRes.json());
        } catch (err) {
          setApiError('Error loading admin dashboard: ' + err.message);
        } finally {
          setIsLoading(false);
        }
      };
      fetchAdminData();
    }
  }, [token, user]);

  const handleDeleteUser = async (id) => {
    if (id === user.id) return alert('You cannot delete your own account while logged in.');
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete user');
      
      setAdminUsers(adminUsers.filter(u => u.id !== id));
    } catch (err) {
      setApiError(err.message);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  if (isLoading) {
    return <div className="text-center py-12 text-slate-500">Loading admin data...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {apiError && (
        <div className="bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400 p-4 rounded-2xl mb-6 text-sm text-center font-medium border border-red-100 dark:border-red-900">
          {apiError}
        </div>
      )}

      {/* Users List Section */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-indigo-500" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Registered Users</h2>
        </div>
        <div className="bg-white dark:bg-black rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 dark:border-neutral-800 overflow-hidden divide-y divide-slate-100 dark:divide-neutral-800">
          {adminUsers.length === 0 ? (
            <div className="p-6 text-center text-slate-500">No users found.</div>
          ) : (
            adminUsers.map(u => (
              <div key={u.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-neutral-900/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-neutral-800 flex items-center justify-center font-bold text-slate-400 dark:text-slate-500">
                    {u.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{u.username}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">ID: {u.id} • Role: {u.role}</p>
                  </div>
                </div>
                {u.id !== user.id && (
                  <button 
                    onClick={() => handleDeleteUser(u.id)}
                    className="p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-full transition-colors"
                    title="Delete User"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Activity Logs Section */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-emerald-500" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Activity Logs</h2>
        </div>
        <div className="bg-white dark:bg-black rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 dark:border-neutral-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 bg-slate-50 dark:bg-neutral-900/50 dark:text-slate-400 uppercase border-b border-slate-200 dark:border-neutral-800">
                <tr>
                  <th className="px-6 py-3 font-medium">Time</th>
                  <th className="px-6 py-3 font-medium">User ID</th>
                  <th className="px-6 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-neutral-800">
                {adminActivities.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-4 text-center text-slate-500">No activity logged yet.</td>
                  </tr>
                ) : (
                  adminActivities.map((act) => (
                    <tr key={act.id} className="hover:bg-slate-50 dark:hover:bg-neutral-900/50 transition-colors">
                      <td className="px-6 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{formatDate(act.timestamp)}</td>
                      <td className="px-6 py-3 font-medium text-slate-700 dark:text-slate-300">User {act.userId}</td>
                      <td className="px-6 py-3">
                        <span className="px-2.5 py-1 bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-slate-300 rounded text-xs font-semibold tracking-wide">
                          {act.action}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
