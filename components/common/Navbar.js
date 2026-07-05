import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

/*  NOTE:
    – We import from *two* levels up (“../auth”) because this file lives in
      src/components/common, while AuthContext lives in src/components/auth
*/
import { AuthContext } from '../auth/AuthContext';

const Navbar = () => {
  const { isAuthenticated, user, logout } = React.useContext(AuthContext);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItemClass =
    'px-3 py-2 rounded hover:bg-blue-600 hover:text-white transition-colors';

  return (
    <header className="bg-blue-500 text-white shadow-md sticky top-0 z-50">
      <nav className="container mx-auto flex items-center justify-between p-4">
        {/* Brand / Logo */}
        <Link to="/" className="text-xl font-bold tracking-wide">
          Smart‑Traffic
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex space-x-4">
          {isAuthenticated && (
            <>
              <li>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `${navItemClass} ${isActive ? 'bg-blue-600' : ''}`
                  }
                >
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/monitor"
                  className={({ isActive }) =>
                    `${navItemClass} ${isActive ? 'bg-blue-600' : ''}`
                  }
                >
                  Monitor
                </NavLink>
              </li>
            </>
          )}
        </ul>

        {/* Right‑hand side */}
        <div className="hidden md:block">
          {isAuthenticated ? (
            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded transition-colors"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-gray-100 transition-colors"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden focus:outline-none"
          aria-label="Toggle Menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {mobileOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <ul className="md:hidden bg-blue-400 space-y-2 px-4 pb-4">
          {isAuthenticated ? (
            <>
              <li>
                <NavLink
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `${navItemClass} block ${isActive ? 'bg-blue-600' : ''}`
                  }
                >
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/monitor"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `${navItemClass} block ${isActive ? 'bg-blue-600' : ''}`
                  }
                >
                  Monitor
                </NavLink>
              </li>
              <li>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded hover:bg-blue-600 transition-colors"
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <li>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded hover:bg-blue-600 transition-colors"
              >
                Login
              </Link>
            </li>
          )}
        </ul>
      )}
    </header>
  );
};

export default Navbar;
