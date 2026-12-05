import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Utensils, X } from 'lucide-react';
import { CafeTable } from '../../types';
import api from '../../services/api';
import { AdminLayout } from './AdminLayout';

export const TableManagement: React.FC = () => {
  const [tables, setTables] = useState<CafeTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState('4');
  const [status, setStatus] = useState<'AVAILABLE' | 'OCCUPIED' | 'RESERVED'>('AVAILABLE');
  const [error, setError] = useState('');

  const fetchTables = async () => {
    try {
      const res = await api.get('/tables');
      setTables(res.data);
    } catch (err) {
      console.error('Error fetching tables', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleOpenModal = (table?: CafeTable) => {
    if (table) {
      setEditingId(table.id);
      setTableNumber(table.tableNumber);
      setCapacity(table.capacity.toString());
      setStatus(table.status);
    } else {
      setEditingId(null);
      setTableNumber('');
      setCapacity('4');
      setStatus('AVAILABLE');
    }
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { tableNumber, capacity: Number(capacity), status };
      if (editingId) {
        await api.put(`/admin/tables/${editingId}`, payload);
      } else {
        await api.post('/admin/tables', payload);
      }
      setIsModalOpen(false);
      fetchTables();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save table');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this table?')) return;
    try {
      await api.delete(`/admin/tables/${id}`);
      fetchTables();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete table');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-stone-950 text-stone-500 flex items-center justify-center">Loading tables...</div>;
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-stone-100">Cafe Table Management</h1>
            <p className="text-sm text-stone-400 mt-1">Configure dine-in cafe tables and capacities</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl shadow-lg transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add Cafe Table</span>
          </button>
        </div>

        <div className="bg-stone-900 rounded-3xl border border-stone-800 p-8 shadow-xl">
          {tables.length === 0 ? (
            <div className="text-center py-16 text-stone-500">
              <Utensils className="w-12 h-12 text-stone-600 mx-auto mb-4" />
              <p className="text-stone-300 font-medium">No cafe tables found.</p>
              <p className="text-xs text-stone-500 mt-1">Click "Add Cafe Table" to set up your tables.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {tables.map(table => (
                <div key={table.id} className="bg-stone-950 p-6 rounded-2xl border border-stone-800 shadow-lg flex flex-col justify-between space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-stone-100">Table #{table.tableNumber}</h3>
                      <p className="text-xs text-stone-400 mt-1">Capacity: {table.capacity} guests</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${table.status === 'AVAILABLE' ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-600/20 text-amber-400 border border-amber-500/30'}`}>
                      {table.status}
                    </span>
                  </div>
                  <div className="flex justify-end space-x-2 pt-4 border-t border-stone-900">
                    <button
                      onClick={() => handleOpenModal(table)}
                      className="p-2 bg-stone-900 hover:bg-stone-800 text-stone-300 rounded-xl transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(table.id)}
                      className="p-2 bg-stone-900 hover:bg-red-900/50 text-stone-300 hover:text-red-400 rounded-xl transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-stone-800 pb-4">
              <h2 className="text-xl font-bold text-stone-100">{editingId ? 'Edit Table' : 'Add Cafe Table'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-200">
                <X className="w-6 h-6" />
              </button>
            </div>

            {error && (
              <div className="bg-red-950/50 border border-red-800 text-red-300 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Table Number</label>
                <input
                  type="text"
                  required
                  value={tableNumber}
                  onChange={e => setTableNumber(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="10"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Guest Capacity</label>
                <input
                  type="number"
                  required
                  value={capacity}
                  onChange={e => setCapacity(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="4"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as any)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="OCCUPIED">Occupied</option>
                  <option value="RESERVED">Reserved</option>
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
                  Save Table
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
