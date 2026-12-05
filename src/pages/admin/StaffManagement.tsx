import React, { useEffect, useState } from 'react';
import { Plus, Users, X } from 'lucide-react';
import { User } from '../../types';
import api from '../../services/api';
import { AdminLayout } from './AdminLayout';

export const StaffManagement: React.FC = () => {
  const [staffList, setStaffList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'KITCHEN' | 'SERVER'>('KITCHEN');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const fetchStaff = async () => {
    try {
      const res = await api.get('/admin/staff');
      setStaffList(res.data);
    } catch (err) {
      console.error('Error fetching staff', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/staff', { fullName, email, password, role, phone });
      setIsModalOpen(false);
      setFullName('');
      setEmail('');
      setPassword('');
      setPhone('');
      fetchStaff();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create staff account');
    }
  };

  const handleToggleStatus = async (id: string, active: boolean) => {
    try {
      await api.patch(`/admin/staff/${id}/status`, { active: !active });
      fetchStaff();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update staff status');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-stone-950 text-stone-500 flex items-center justify-center">Loading staff accounts...</div>;
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-stone-100">Staff Management</h1>
            <p className="text-sm text-stone-400 mt-1">Create and manage Kitchen and Server staff accounts</p>
          </div>
          <button
            onClick={() => { setIsModalOpen(true); setError(''); }}
            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl shadow-lg transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Create Staff Account</span>
          </button>
        </div>

        <div className="bg-stone-900 rounded-3xl border border-stone-800 p-8 shadow-xl">
          {staffList.length === 0 ? (
            <div className="text-center py-16 text-stone-500">
              <Users className="w-12 h-12 text-stone-600 mx-auto mb-4" />
              <p className="text-stone-300 font-medium">No staff accounts found.</p>
              <p className="text-xs text-stone-500 mt-1">Click "Create Staff Account" to add kitchen or server staff.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-800 text-xs font-semibold uppercase tracking-wider text-stone-400">
                    <th className="pb-4">Name</th>
                    <th className="pb-4">Email</th>
                    <th className="pb-4">Role</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800 text-sm">
                  {staffList.map(staff => (
                    <tr key={staff.id} className="hover:bg-stone-950/50 transition-colors">
                      <td className="py-4 font-bold text-stone-100">{staff.fullName}</td>
                      <td className="py-4 text-stone-400">{staff.email}</td>
                      <td className="py-4">
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-600/20 text-amber-400 border border-amber-500/30">
                          {staff.role}
                        </span>
                      </td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${staff.active ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-600/20 text-red-400 border border-red-500/30'}`}>
                          {staff.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <button
                          onClick={() => handleToggleStatus(staff.id, staff.active ?? true)}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${staff.active ? 'bg-red-950/50 hover:bg-red-900 text-red-300 border border-red-800' : 'bg-emerald-950/50 hover:bg-emerald-900 text-emerald-300 border border-emerald-800'}`}
                        >
                          {staff.active ? 'Deactivate' : 'Activate'}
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

      {isModalOpen && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-stone-800 pb-4">
              <h2 className="text-xl font-bold text-stone-100">Create Staff Account</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-200">
                <X className="w-6 h-6" />
              </button>
            </div>

            {error && (
              <div className="bg-red-950/50 border border-red-800 text-red-300 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSaveStaff} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="Chef Gordon"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="kitchen@cafeflow.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as any)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                >
                  <option value="KITCHEN">Kitchen Staff</option>
                  <option value="SERVER">Server Staff</option>
                </select>
              </div>

              <div className="pt-4 flex space-x-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 bg-stone-800 hover:bg-stone-700 text-stone-300 font-semibold rounded-xl text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl text-sm shadow-lg transition-colors"
                >
                  Create Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
