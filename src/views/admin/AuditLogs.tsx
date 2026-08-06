import React, { useEffect, useState } from 'react';
import { Activity, Clock, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface AuditLog {
  id: number;
  action: string;
  metadata: any;
  actor_id: number;
  created_at: string;
  actor_email?: string;
}

export const AdminAuditLogs: React.FC = () => {
  const { role } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/audit-logs', {
          credentials: 'include',
        });
        if (!response.ok) throw new Error('Failed to fetch logs');
        const data = await response.json();
        setLogs(data);
      } catch (err) {
        setError('Failed to load audit logs');
        console.error('Error fetching logs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const getActionIcon = (action: string) => {
    if (action.includes('LOGIN') || action.includes('LOGOUT')) return <Clock className="w-4 h-4" />;
    if (action.includes('SECRET') || action.includes('API_KEY')) return <Shield className="w-4 h-4" />;
    return <Activity className="w-4 h-4" />;
  };

  const getActionColor = (action: string) => {
    if (action.includes('LOGIN')) return 'text-green-400';
    if (action.includes('LOGOUT')) return 'text-yellow-400';
    if (action.includes('SECRET') || action.includes('API_KEY')) return 'text-red-400';
    return 'text-blue-400';
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white tracking-tight">Tenant Audit Logs</h1>
      
      <div className="glass border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">
            <Activity className="w-12 h-12 mx-auto mb-4 text-slate-600 animate-pulse" />
            <p>Loading audit logs...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-400">
            <Activity className="w-12 h-12 mx-auto mb-4 text-red-600" />
            <p>{error}</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <Activity className="w-12 h-12 mx-auto mb-4 text-slate-600" />
            <p>
              {role === 'Moderator' ? 'Limited scope activity logs will appear here.' : 'Organization-wide activity logs will appear here.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {logs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-slate-800/50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className={`mt-1 ${getActionColor(log.action)}`}>
                    {getActionIcon(log.action)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-medium ${getActionColor(log.action)}`}>
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-slate-500 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-sm text-slate-400 mt-1">
                      Email: {log.actor_email ?? "Unknown User"}
                      {log.metadata && Object.keys(log.metadata).length > 0 && (
                        <span className="ml-2">
                          • {JSON.stringify(log.metadata)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};