import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, Key, Activity, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const VaultLayout: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Secrets', path: '/vault/secrets', icon: Lock },
    { name: 'API Keys', path: '/vault/api-keys', icon: Key },
    { name: 'Activity', path: '/vault/logs', icon: Activity },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Lock className="h-8 w-8 text-emerald-500" />
              <span className="font-bold text-xl tracking-tight text-emerald-50">The Vault</span>
            </div>
            <div className="flex space-x-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-emerald-500/10 text-emerald-400 shadow-[inset_0_-2px_0_rgba(16,185,129,0.5)]'
                        : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.name}
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-900 hover:text-red-400 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
};
