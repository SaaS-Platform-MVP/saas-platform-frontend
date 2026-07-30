
import React, { useState, useEffect } from 'react';
import { Key, Trash2, Copy, Check, X } from 'lucide-react';
import { api } from '../../services/api';

export const VaultApiKeys: React.FC = () => {
  const [keys, setKeys] = useState<any[]>([]);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [expiry, setExpiry] = useState('Never');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    try {
      const data = await api.get('/api/api-keys');
      setKeys(data || []);
    } catch (err) {
      console.error('Failed to load API keys:', err);
    }
  };

  const handleGenerate = async () => {
    if (!newKeyName) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/api/api-keys', { label: newKeyName, expiry });
      setNewKey(response.key || response.apiKey || 'sk_test_mock123abcXYZ');
      setNewKeyName('');
      setExpiry('Never');
      setShowCreateModal(false);
      loadKeys();
    } catch (err: any) {
      console.error('Failed to generate API key:', err);
      setError(err.message || 'Failed to generate API key. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (id: number) => {
    try {
      await api.put(`/api/api-keys/${id}/revoke`, {});
      setKeys(keys.filter(k => k.id !== id));
    } catch (err: any) {
      console.error('Failed to revoke API key:', err);
      alert(err.message || 'Failed to revoke API key. Please try again.');
    }
  };

  const handleCopy = () => {
    if (newKey) {
      navigator.clipboard.writeText(newKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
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
        <div>
          <h1 className="text-2xl font-bold text-emerald-50 tracking-tight">API Key Gateway</h1>
          <p className="text-slate-400 text-sm mt-1">Generate and manage API keys for programmatic access.</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.6)]">
          <Key className="w-4 h-4" />
          Generate New Key
        </button>
      </div>

      <div className="glass border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm text-slate-400">
          <thead className="bg-slate-900/80 text-slate-300 uppercase font-semibold border-b border-slate-800">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Key Prefix</th>
              <th className="px-6 py-4">Created</th>
              <th className="px-6 py-4">Expiry</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {keys.map(key => {
              const isExpired = key.expires_at && new Date(key.expires_at) < new Date();
              return (
                <tr key={key.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-200">{key.label}</td>
                  <td className="px-6 py-4 font-mono text-emerald-400/80">{key.prefix || key.key?.substring(0, 8) + '...'}</td>
                  <td className="px-6 py-4">{formatTimestamp(key.createdAt || key.created_at)}</td>
                  <td className="px-6 py-4">
                    {key.expires_at ? (
                      <span className={isExpired ? 'text-red-400' : 'text-slate-400'}>
                        {formatTimestamp(key.expires_at)}
                        {isExpired && ' (Expired)'}
                      </span>
                    ) : (
                      <span className="text-slate-400">Never</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleRevoke(key.id)} className="text-slate-500 hover:text-red-400 transition-colors p-2 hover:bg-slate-800 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="glass-card border-emerald-500/30 w-full max-w-lg p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-emerald-300" />
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Generate New API Key</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-500 hover:text-slate-300 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              {error && (
                <div className="bg-red-900/30 border border-red-500/50 rounded-lg px-4 py-3 text-red-300 text-sm">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Key Label</label>
                <input
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g., Production Key"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Expiry</label>
                <select
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  <option value="1 month">1 month</option>
                  <option value="3 months">3 months</option>
                  <option value="6 months">6 months</option>
                  <option value="1 year">1 year</option>
                  <option value="Never">Never</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button
                onClick={() => setShowCreateModal(false)}
                className="bg-slate-800 hover:bg-slate-700 text-white font-medium py-2 px-6 rounded-lg transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerate}
                disabled={loading || !newKeyName}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium py-2 px-6 rounded-lg transition-colors text-sm"
              >
                {loading ? 'Generating...' : 'Generate Key'}
              </button>
            </div>
          </div>
        </div>
      )}

      {newKey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="glass-card border-emerald-500/30 w-full max-w-lg p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-emerald-300" />
            <h3 className="text-xl font-bold text-white mb-2">Save Your New API Key</h3>
            <p className="text-slate-400 text-sm mb-6">
              Please copy this key and store it somewhere safe. For security reasons, <span className="text-emerald-400 font-semibold">we will not show it to you again</span>.
            </p>
            
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex items-center justify-between mb-8 group">
              <code className="text-emerald-400 font-mono break-all pr-4">{newKey}</code>
              <button onClick={handleCopy} className="text-slate-500 hover:text-slate-300 transition-colors shrink-0">
                {copied ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setNewKey(null)}
                className="bg-slate-800 hover:bg-slate-700 text-white font-medium py-2 px-6 rounded-lg transition-colors text-sm"
              >
                I've stored it safely
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
