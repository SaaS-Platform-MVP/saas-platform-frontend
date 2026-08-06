import { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';
import { api } from '../../services/api';

export const PlatformAuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.get('/audit-logs/all');
      setLogs(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white tracking-tight">Platform Audit Logs</h1>
      
      <div className="glass border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading audit logs...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-400">{error}</div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <Activity className="w-12 h-12 mx-auto mb-4 text-slate-600" />
            <p>No audit logs found in the platform.</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-900/80 text-slate-300 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Organization</th>
                <th className="px-6 py-4">Metadata</th>
                <th className="px-6 py-4">Created At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {logs.map(log => (
                <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-200">{log.action}</td>
                  <td className="px-6 py-4">{log.actor_email ?? "Unknown User"}</td>
                  <td className="px-6 py-4">{log.organization_name ?? "Platform"}</td>
                  <td className="px-6 py-4">
                    <pre className="text-xs bg-slate-900/50 p-2 rounded overflow-x-auto">
                      {typeof log.metadata === 'string' ? log.metadata : JSON.stringify(log.metadata, null, 2)}
                    </pre>
                  </td>
                  <td className="px-6 py-4">{new Date(log.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
