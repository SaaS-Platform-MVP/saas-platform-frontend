import { useState, useEffect } from 'react';
import { Users, Power, PowerOff } from 'lucide-react';
import { api } from '../../services/api';

export const PlatformUsers: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.get('/users/all');
      setUsers(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    api.get('/auth/me').then((data: any) => {
      if (data) setCurrentUserId(data.userId || data.id);
    }).catch(() => {});
  }, []);

  const toggleStatus = async (id: number | string, currentStatus: string) => {
    const newStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      await api.post(`/users/${id}/state`, { status: newStatus });
      fetchUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to change user state');
    }
  };

  const changeRole = async (id: number | string, newRole: string) => {
    try {
      await api.post(`/users/${id}/role`, { roleName: newRole });
      fetchUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to change user role');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white tracking-tight">Global User Management</h1>
      </div>

      <div className="glass border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading users...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-400">{error}</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-4 text-slate-600" />
            <p>No users found in the platform.</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-900/80 text-slate-300 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Organization</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {users.map(user => {
                const isCurrentUser = String(user.id) === String(currentUserId);
                
                return (
                  <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-200">{user.email}</td>
                    <td className="px-6 py-4">
                      {isCurrentUser ? (
                        <span>SuperAdmin</span>
                      ) : (
                        <select
                          value={user.role_name}
                          onChange={(e) => changeRole(user.id, e.target.value)}
                          className="bg-slate-900/50 border border-slate-700 rounded p-1 text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                        >
                          <option value="Admin">Admin</option>
                          <option value="Moderator">Moderator</option>
                          <option value="Customer">Customer</option>
                        </select>
                      )}
                    </td>
                    <td className="px-6 py-4">{user.organization_name || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.status === 'Active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {isCurrentUser ? (
                        <span className="text-slate-500">—</span>
                      ) : (
                        <button onClick={() => toggleStatus(user.id, user.status)} className="text-slate-500 hover:text-slate-300 transition-colors p-2 hover:bg-slate-800 rounded-lg" title={user.status === 'Active' ? 'Suspend User' : 'Activate User'}>
                          {user.status === 'Active' ? <PowerOff className="w-4 h-4 text-red-400" /> : <Power className="w-4 h-4 text-indigo-400" />}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
