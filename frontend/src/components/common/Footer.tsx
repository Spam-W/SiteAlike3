import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-surface-800 border-t border-surface-700 py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-semibold text-surface-100 mb-4">SiteAlike</h3>
            <p className="text-surface-400 text-sm">
              Discover websites by tags. Find similar sites based on content, technology, and style.
            </p>
          </div>
          
          {/* Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-surface-100 uppercase tracking-wider mb-4">
              Navigate
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-surface-400 hover:text-surface-100 text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/tags" className="text-surface-400 hover:text-surface-100 text-sm">
                  Browse Tags
                </Link>
              </li>
              <li>
                <Link to="/search" className="text-surface-400 hover:text-surface-100 text-sm">
                  Search
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Search Tips */}
          <div>
            <h4 className="text-sm font-semibold text-surface-100 uppercase tracking-wider mb-4">
              Search Syntax
            </h4>
            <ul className="space-y-2 text-sm text-surface-400">
              <li><code className="text-tag-general">tag1 tag2</code> — AND</li>
              <li><code className="text-tag-technology">-tag</code> — Exclude</li>
              <li><code className="text-tag-industry">~tag1 ~tag2</code> — OR</li>
              <li><code className="text-tag-style">tag*</code> — Wildcard</li>
            </ul>
          </div>
          
          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold text-surface-100 uppercase tracking-wider mb-4">
              Legal
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-surface-400 hover:text-surface-100 text-sm">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="text-surface-400 hover:text-surface-100 text-sm">
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-surface-700 text-center text-surface-500 text-sm">
          © {new Date().getFullYear()} SiteAlike. Built with React + AWS.
        </div>
      </div>
    </footer>
  );
}
