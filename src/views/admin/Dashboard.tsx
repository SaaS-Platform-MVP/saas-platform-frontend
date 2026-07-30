import React from 'react';
import { Shield } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white tracking-tight">Dashboard Overview</h1>
      
      <div className="glass-card p-6 border-indigo-500/20">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-indigo-500/10 rounded-lg">
            <Shield className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-200">Welcome to Admin Console</h2>
            <p className="text-slate-400 mt-2 max-w-2xl text-sm leading-relaxed">
              Manage your organization's users, review audit logs, and oversee tenant-wide security settings. Use the navigation above to access different management modules.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
