import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Coffee, X } from 'lucide-react';
import { MenuItem } from '../../types';
import api from '../../services/api';
import { AdminLayout } from './AdminLayout';

export const MenuManagement: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [available, setAvailable] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const menuRes = await api.get('/menu');
      setMenuItems(menuRes.data);
    } catch (err) {
      console.error('Error fetching admin menu data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (item?: MenuItem) => {
    if (item) {
      setEditingId(item.id);
      setName(item.name);
      setDescription(item.description);
      setPrice(item.price.toString());
      setImageUrl(item.imageUrl);
      setAvailable(item.available);
    } else {
      setEditingId(null);
      setName('');
      setDescription('');
      setPrice('');
      setImageUrl('');
      setAvailable(true);
    }
    setError('');
    setIsModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const payload = {
        name,
        description,
        price: Number(price),
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=600',
        available
      };

      if (editingId) {
        await api.put(`/admin/menu/${editingId}`, payload);
      } else {
        await api.post('/admin/menu', payload);
      }

      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save menu item');
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;
    try {
      await api.delete(`/admin/menu/${id}`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete menu item');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-stone-950 text-stone-500 flex items-center justify-center">Loading menu management...</div>;
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-stone-100">Menu Management</h1>
            <p className="text-sm text-stone-400 mt-1">Add, edit, and configure artisan cafe dishes and beverages</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl shadow-lg transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add Menu Item</span>
          </button>
        </div>

        <div className="bg-stone-900 rounded-3xl border border-stone-800 p-8 shadow-xl">
          {menuItems.length === 0 ? (
            <div className="text-center py-16 text-stone-500">
              <Coffee className="w-12 h-12 text-stone-600 mx-auto mb-4" />
              <p className="text-stone-300 font-medium">No menu items found in database.</p>
              <p className="text-xs text-stone-500 mt-1">Click "Add Menu Item" to create your first dish.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-800 text-xs font-semibold uppercase tracking-wider text-stone-400">
                    <th className="pb-4">Item</th>
                    <th className="pb-4">Price</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800 text-sm">
                  {menuItems.map(item => (
                    <tr key={item.id} className="hover:bg-stone-950/50 transition-colors">
                      <td className="py-4 flex items-center space-x-4">
                        <img src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded-xl object-cover border border-stone-800" />
                        <div>
                          <p className="font-bold text-stone-100">{item.name}</p>
                          <p className="text-xs text-stone-400 line-clamp-1">{item.description}</p>
                        </div>
                      </td>
                      <td className="py-4 font-bold text-amber-500">₹{item.price.toFixed(2)}</td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.available ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-600/20 text-red-400 border border-red-500/30'}`}>
                          {item.available ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td className="py-4 text-right space-x-3">
                        <button
                          onClick={() => handleOpenModal(item)}
                          className="p-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl transition-colors inline-block"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-2 bg-stone-800 hover:bg-red-900/50 text-stone-300 hover:text-red-400 rounded-xl transition-colors inline-block"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-8 max-w-lg w-full shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-stone-800 pb-4">
              <h2 className="text-xl font-bold text-stone-100">{editingId ? 'Edit Menu Item' : 'Add New Menu Item'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-200">
                <X className="w-6 h-6" />
              </button>
            </div>

            {error && (
              <div className="bg-red-950/50 border border-red-800 text-red-300 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSaveItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Item Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="Cappuccino"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl p-4 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="Rich espresso with steamed milk foam"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="249.00"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Image URL</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div className="flex items-center space-x-3 pt-2">
                <input
                  type="checkbox"
                  id="available"
                  checked={available}
                  onChange={e => setAvailable(e.target.checked)}
                  className="w-5 h-5 rounded border-stone-800 bg-stone-950 text-red-600 focus:ring-0"
                />
                <label htmlFor="available" className="text-sm font-medium text-stone-300">Available for ordering</label>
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
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
