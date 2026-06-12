import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';
import { User } from '../types';
import { useAuth } from '../hooks/useAuth';

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const auth = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await adminAPI.getAllUsers();
      setUsers(res.data);
    } catch {
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!window.confirm('Delete user?')) return;

    try {
      await adminAPI.deleteUser(id);
      setUsers(users.filter((u) => u.id !== id));

      // If the deleted user is the currently authenticated user, force logout and
      // redirect them to the register page so they cannot remain in a deleted session.
      if (auth.user && auth.user.id === id) {
        // logout from context and navigate to register page
        auth.logout();
        navigate('/register');
      }
    } catch {
      setError('Failed to delete user');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
    </div>
  );

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-[rgba(11,26,52,0.82)] border border-white/10 rounded-2xl p-6 shadow-lg">
          <h2 className="text-2xl font-semibold text-white mb-4">Users</h2>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {users.length === 0 ? (
            <p className="text-gray-300">No users found</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead>
                  <tr className="text-left text-sm text-gray-300">
                    <th className="px-4 py-2">ID</th>
                    <th className="px-4 py-2">Name</th>
                    <th className="px-4 py-2">Email</th>
                    <th className="px-4 py-2">Role</th>
                    <th className="px-4 py-2">Created</th>
                    <th className="px-4 py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {users.map((u) => (
                    <tr key={u.id} className="odd:bg-white/2">
                      <td className="px-4 py-3 text-sm text-gray-200">{u.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-200">{u.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-200">{u.email}</td>
                      <td className="px-4 py-3 text-sm text-gray-200">{u.role}</td>
                      <td className="px-4 py-3 text-sm text-gray-200">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm">
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};