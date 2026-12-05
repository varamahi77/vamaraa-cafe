import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, FolderTree, X } from 'lucide-react';
import { Category } from '../../types';
import api from '../../services/api';
import { AdminLayout } from './AdminLayout';

export const CategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Error fetching categories', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenModal = (cat?: Category) => {
    if (cat) {
      setEditingId(cat.id);
      setName(cat.name);
      setDescription(cat.description);
    } else {
      setEditingId(null);
      setName('');
      setDescription('');
    }
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/admin/categories/${editingId}`, { name, description });
      } else {
        await api.post('/admin/categories', { name, description });
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save category');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      fetchCategories();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete category');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-stone-950 text-stone-500 flex items-center justify-center">Loading categories...</div>;
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-stone-100">Category Management</h1>
            <p className="text-sm text-stone-400 mt-1">Organize menu items into food and beverage categories</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl shadow-lg transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add Category</span>
          </button>
        </div>

        <div className="bg-stone-900 rounded-3xl border border-stone-800 p-8 shadow-xl">
          {categories.length === 0 ? (
            <div className="text-center py-16 text-stone-500">
              <FolderTree className="w-12 h-12 text-stone-600 mx-auto mb-4" />
              <p className="text-stone-300 font-medium">No categories found in database.</p>
              <p className="text-xs text-stone-500 mt-1">Click "Add Category" to create your first category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map(cat => (
                <div key={cat.id} className="bg-stone-950 p-6 rounded-2xl border border-stone-800 shadow-lg flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-stone-100">{cat.name}</h3>
                    <p className="text-xs text-stone-400 mt-1">{cat.description || 'No description'}</p>
                  </div>
                  <div className="flex justify-end space-x-2 pt-4 border-t border-stone-900">
                    <button
                      onClick={() => handleOpenModal(cat)}
                      className="p-2 bg-stone-900 hover:bg-stone-800 text-stone-300 rounded-xl transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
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
              <h2 className="text-xl font-bold text-stone-100">{editingId ? 'Edit Category' : 'Add Category'}</h2>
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
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Category Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="Beverages"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl p-4 text-stone-100 text-sm focus:outline-none focus:border-red-500"
                  placeholder="Hot and cold artisan drinks"
                />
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
