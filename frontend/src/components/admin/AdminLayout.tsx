import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

const adminNavItems = [
  { path: '/admin', label: 'Dashboard', icon: '📊' },
  { path: '/admin/sites', label: 'Sites', icon: '🌐' },
  { path: '/admin/tags', label: 'Tags', icon: '🏷️' },
  { path: '/admin/users', label: 'Users', icon: '👥' },
];

export function AdminLayout() {
  const location = useLocation();
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen flex bg-surface-900">
      {/* Sidebar */}
      <aside className="w-64 bg-surface-800 border-r border-surface-700">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-surface-700">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-tag-technology flex items-center justify-center">
              <span className="text-white font-bold text-sm">SA</span>
            </div>
            <span className="text-lg font-bold text-surface-100">Admin</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {adminNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-surface-300 hover:bg-surface-700 hover:text-surface-100'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User info */}
        <div className="absolute bottom-0 left-0 w-64 p-4 border-t border-surface-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-surface-600 flex items-center justify-center">
              {user?.username?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div>
              <div className="text-sm font-medium text-surface-100">{user?.username}</div>
              <div className="text-xs text-surface-400 capitalize">{user?.role}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-8 border-b border-surface-700 bg-surface-800/50">
          <h1 className="text-xl font-semibold text-surface-100">
            {adminNavItems.find((item) => item.path === location.pathname)?.label || 'Admin'}
          </h1>
          <Link to="/" className="text-surface-400 hover:text-surface-100 text-sm">
            ← Back to Site
          </Link>
        </header>

        {/* Content */}
        <main className="flex-1 p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
