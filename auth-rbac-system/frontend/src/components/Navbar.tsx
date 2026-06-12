import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="relative z-20">
      <div className="backdrop-filter backdrop-blur-md bg-[rgba(5,12,32,0.55)]">
        <div className="flex justify-between items-center max-w-6xl mx-auto px-6 py-4">
          <Link to="/" className="text-2xl font-bold text-white">
            AuthRBAC
          </Link>

          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-6">
              {!isAuthenticated && (
                <>
                  <Link to="/login" className="text-sm text-gray-200 hover:text-blue-200">Login</Link>
                  <Link to="/register" className="text-sm text-gray-200 hover:text-blue-200">Register</Link>
                </>
              )}

              {isAuthenticated && (
                <>
                  <Link to="/dashboard" className="text-sm text-gray-200 hover:text-blue-200">Dashboard</Link>
                  {isAdmin && <Link to="/admin/users" className="text-sm text-gray-200 hover:text-blue-200">Users</Link>}
                </>
              )}
            </div>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-100">{user.name}</div>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                >
                  Logout
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </nav>
  );
};