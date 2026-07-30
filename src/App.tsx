import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

import { Login } from './views/Login';

// Platform Routes (SuperAdmin)
import { PlatformLayout } from './layouts/PlatformLayout';
import { PlatformDashboard } from './views/platform/Dashboard';
import { PlatformOrganizations } from './views/platform/Organizations';
import { PlatformUsers } from './views/platform/Users';
import { PlatformAuditLogs } from './views/platform/AuditLogs';

// Admin Routes
import { AdminLayout } from './layouts/AdminLayout';
import { AdminDashboard } from './views/admin/Dashboard';
import { AdminUsers } from './views/admin/Users';
import { AdminAuditLogs } from './views/admin/AuditLogs';

// Vault Routes
import { VaultLayout } from './layouts/VaultLayout';
import { VaultSecrets } from './views/vault/Secrets';
import { VaultApiKeys } from './views/vault/ApiKeys';
import { VaultMyActivity } from './views/vault/MyActivity';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          
          {/* Platform Routes (SuperAdmin only) */}
          <Route element={<ProtectedRoute allowedRoles={['SuperAdmin']} />}>
            <Route path="/platform" element={<PlatformLayout />}>
              <Route index element={<Navigate to="/platform/dashboard" replace />} />
              <Route path="dashboard" element={<PlatformDashboard />} />
              <Route path="organizations" element={<PlatformOrganizations />} />
              <Route path="users" element={<PlatformUsers />} />
              <Route path="logs" element={<PlatformAuditLogs />} />
            </Route>
          </Route>

          {/* Admin Routes (Admin & Moderator) */}
          <Route element={<ProtectedRoute allowedRoles={['Admin', 'Moderator']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="logs" element={<AdminAuditLogs />} />
            </Route>
          </Route>

          {/* Customer Vault Routes */}
          <Route element={<ProtectedRoute allowedRoles={['Customer']} />}>
            <Route path="/vault" element={<VaultLayout />}>
              <Route index element={<Navigate to="/vault/secrets" replace />} />
              <Route path="secrets" element={<VaultSecrets />} />
              <Route path="api-keys" element={<VaultApiKeys />} />
              <Route path="logs" element={<VaultMyActivity />} />
            </Route>
          </Route>
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
