import React from 'react';
import { Globe } from 'lucide-react';

export const PlatformDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white tracking-tight">Platform Overview</h1>
      
      <div className="glass-card p-6 border-blue-500/20">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-500/10 rounded-lg">
            <Globe className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-200">Welcome, SuperAdmin</h2>
            <p className="text-slate-400 mt-2 max-w-2xl text-sm leading-relaxed">
              From this global dashboard, you can provision and manage multi-tenant organizations, oversee all platform users, and review system-wide audit logs. You are restricted from viewing tenant secrets and API keys.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
