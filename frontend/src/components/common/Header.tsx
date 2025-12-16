import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { SearchBar } from '../search/SearchBar';

export function Header() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Don't show search bar on search page (it has its own)
  const isSearchPage = location.pathname === '/search';

  const handleSearch = (query: string) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-surface-800/95 backdrop-blur border-b border-surface-700">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-tag-technology flex items-center justify-center">
              <span className="text-white font-bold text-sm">SA</span>
            </div>
            <span className="text-xl font-bold text-surface-100">SiteAlike</span>
          </Link>

          {/* Search Bar - hidden on search page */}
          {!isSearchPage && (
            <div className="flex-1 max-w-xl mx-8">
              <SearchBar onSearch={handleSearch} />
            </div>
          )}

          {/* Navigation */}
          <nav className="flex items-center space-x-4">
            <Link to="/tags" className="text-surface-300 hover:text-surface-100 transition-colors">
              Tags
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link to="/submit" className="btn-primary text-sm">
                  Submit Site
                </Link>
                <div className="relative group">
                  <button className="flex items-center space-x-2 text-surface-300 hover:text-surface-100">
                    <div className="w-8 h-8 rounded-full bg-surface-600 flex items-center justify-center">
                      {user?.username?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  </button>
                  <div className="absolute right-0 mt-2 w-48 py-2 bg-surface-800 border border-surface-700 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <Link to="/profile" className="block px-4 py-2 text-surface-300 hover:text-surface-100 hover:bg-surface-700">
                      Profile
                    </Link>
                    {user?.role === 'admin' && (
                      <Link to="/admin" className="block px-4 py-2 text-surface-300 hover:text-surface-100 hover:bg-surface-700">
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-surface-300 hover:text-surface-100 hover:bg-surface-700"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-surface-300 hover:text-surface-100 transition-colors">
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
