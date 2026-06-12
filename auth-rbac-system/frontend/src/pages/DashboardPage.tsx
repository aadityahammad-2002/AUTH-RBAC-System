import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { userAPI } from '../services/api';
import { User } from '../types';

export const DashboardPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await userAPI.getProfile();
        setProfile(res.data);
      } catch {
        // ignore for now
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
    </div>
  );

  return (
    <div className="min-h-screen bg-transparent flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-3xl">
        <div className="bg-[rgba(11,26,52,0.82)] border border-white/10 rounded-2xl p-8 shadow-xl">
          <h2 className="text-2xl font-semibold text-white mb-4">Dashboard</h2>

          {profile && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              <div className="bg-white/5 p-4 rounded-lg">
                <p className="text-sm text-gray-300">Name</p>
                <div className="text-lg text-white font-medium">{profile.name}</div>
              </div>
              <div className="bg-white/5 p-4 rounded-lg">
                <p className="text-sm text-gray-300">Email</p>
                <div className="text-lg text-white font-medium">{profile.email}</div>
              </div>
              <div className="bg-white/5 p-4 rounded-lg">
                <p className="text-sm text-gray-300">Role</p>
                <div className="text-lg text-white font-medium">{profile.role}</div>
              </div>
              <div className="bg-white/5 p-4 rounded-lg">
                <p className="text-sm text-gray-300">Joined</p>
                <div className="text-lg text-white font-medium">{new Date(profile.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
          )}

          <div className="mt-4">
            {isAdmin ? (
              <div className="p-4 bg-white/5 rounded-lg">
                <h3 className="text-lg text-white font-semibold">Admin</h3>
                <p className="text-gray-300">You can manage users.</p>
              </div>
            ) : (
              <div className="p-4 bg-white/5 rounded-lg">
                <h3 className="text-lg text-white font-semibold">User</h3>
                <p className="text-gray-300">Normal user access.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};