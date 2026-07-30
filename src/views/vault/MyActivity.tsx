
import React, { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';
import { api } from '../../services/api';

export const VaultMyActivity: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await api.get('/audit-logs');
      // Transform backend data to match frontend format
      const transformedLogs = data.map((log: any) => ({
        id: log.id,
        action: formatAction(log.action, log.metadata),
        timestamp: formatTimestamp(log.created_at),
        status: 'Success' // Default to success for now
      }));
      setLogs(transformedLogs);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatAction = (action: string, metadata: any) => {
    switch (action) {
      case 'SECRET_CREATED':
        return `Created Secret ${metadata?.title || 'Unknown'}`;
      case 'API_KEY_GENERATED':
        return `Generated API Key ${metadata?.label || 'Unknown'}`;
      case 'SECRET_DELETED':
        return `Deleted Secret ${metadata?.secretId || 'Unknown'}`;
      case 'API_KEY_REVOKED':
        return `Revoked API Key ${metadata?.apiKeyId || 'Unknown'}`;
      default:
        return action;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-emerald-50 tracking-tight">My Activity</h1>
        <button 
          onClick={loadLogs} 
          disabled={loading}
          className="bg-slate-800 hover:bg-slate-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      
      <div className="glass border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">
            <p>Loading activity logs...</p>
          </div>
        ) : logs.length > 0 ? (
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-900/80 text-slate-300 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {logs.map(log => (
                <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-200">{log.action}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      log.status === 'Success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-yellow-500/10 text-yellow-400'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">{log.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8 text-center text-slate-400">
            <Activity className="w-12 h-12 mx-auto mb-4 text-slate-600" />
            <p>No recent activity found.</p>
          </div>
        )}
      </div>
    </div>
  );
};
