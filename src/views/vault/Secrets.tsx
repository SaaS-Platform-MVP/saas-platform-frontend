
import { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../services/api';

export const VaultSecrets: React.FC = () => {
  const [secrets, setSecrets] = useState<any[]>([]);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSecretTitle, setNewSecretTitle] = useState('');
  const [newSecretValue, setNewSecretValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSecrets();
  }, []);

  const loadSecrets = async () => {
    try {
      const data = await api.get('/api/secrets');
      setSecrets(data || []);
    } catch (err) {
      console.error('Failed to load secrets:', err);
    }
  };

  const toggleReveal = (id: number) => {
    setRevealed(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreate = async () => {
    if (!newSecretTitle || !newSecretValue) return;
    
    setLoading(true);
    setError(null);
    try {
      await api.post('/api/secrets', { title: newSecretTitle, secretValue: newSecretValue });
      setNewSecretTitle('');
      setNewSecretValue('');
      setShowCreateModal(false);
      loadSecrets();
    } catch (err: any) {
      console.error('Failed to create secret:', err);
      setError(err.message || 'Failed to create secret. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/secrets/${id}`);
      setSecrets(secrets.filter(s => s.id !== id));
    } catch (err: any) {
      console.error('Failed to delete secret:', err);
      alert(err.message || 'Failed to delete secret. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-emerald-50 tracking-tight">Secret Vault Manager</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your environment variables and sensitive credentials safely.</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center gap-2 text-sm shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]">
          <Plus className="w-4 h-4" />
          New Secret
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {secrets.map(secret => (
          <div key={secret.id} className="glass-card p-6 border-emerald-500/20 hover:border-emerald-500/40 transition-colors group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-500" />
                <h3 className="font-medium text-slate-200">{secret.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => toggleReveal(secret.id)} className="text-slate-500 group-hover:text-emerald-400 transition-colors">
                  {revealed[secret.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button onClick={() => handleDelete(secret.id)} className="text-slate-500 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-3 border border-slate-800 font-mono text-sm text-slate-300 break-all transition-all">
              {revealed[secret.id] ? secret.secretValue : '••••••••••••••••'}
            </div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="glass-card border-emerald-500/30 w-full max-w-lg p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-emerald-300" />
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Create New Secret</h3>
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
                <label className="block text-sm font-medium text-slate-300 mb-2">Secret Name</label>
                <input
                  type="text"
                  value={newSecretTitle}
                  onChange={(e) => setNewSecretTitle(e.target.value)}
                  placeholder="e.g., DB_PASSWORD"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Secret Value</label>
                <input
                  type="password"
                  value={newSecretValue}
                  onChange={(e) => setNewSecretValue(e.target.value)}
                  placeholder="Enter your secret value"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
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
                onClick={handleCreate}
                disabled={loading || !newSecretTitle || !newSecretValue}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium py-2 px-6 rounded-lg transition-colors text-sm"
              >
                {loading ? 'Creating...' : 'Create Secret'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
