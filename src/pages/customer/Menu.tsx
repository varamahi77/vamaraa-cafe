import React, { useEffect, useState } from 'react';
import { Search, Filter, Coffee, Plus, Check } from 'lucide-react';
import { MenuItem, Category } from '../../types';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';

export const Menu: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('default');
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState<string | null>(null);

  const { addToCart } = useCart();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Error fetching categories', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      try {
        let url = '/menu?available=true';
        if (selectedCategory) url += `&categoryId=${selectedCategory}`;
        if (searchQuery) url += `&search=${encodeURIComponent(searchQuery)}`;
        const res = await api.get(url);
        let items = res.data;

        if (sortBy === 'price-low') {
          items.sort((a: MenuItem, b: MenuItem) => a.price - b.price);
        } else if (sortBy === 'price-high') {
          items.sort((a: MenuItem, b: MenuItem) => b.price - a.price);
        } else if (sortBy === 'name') {
          items.sort((a: MenuItem, b: MenuItem) => a.name.localeCompare(b.name));
        }

        setMenuItems(items);
      } catch (err) {
        console.error('Error fetching menu items', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [selectedCategory, searchQuery, sortBy]);

  const handleAddToCart = (item: MenuItem) => {
    addToCart(item, 1);
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="bg-stone-950 text-stone-100 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight text-stone-100">Our Artisan Menu</h1>
          <p className="mt-2 text-stone-400">Explore our freshly prepared food and beverage offerings</p>
        </div>

        {/* Filters and Search Bar */}
        <div className="bg-stone-900 p-6 rounded-3xl border border-stone-800 shadow-xl mb-10 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-500">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search dishes, coffee, pastries..."
              className="w-full pl-10 pr-4 py-3 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-300 text-sm focus:outline-none focus:border-amber-500"
            >
              <option value="default">Sort by: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex overflow-x-auto pb-4 mb-10 space-x-3 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-6 py-3 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all ${!selectedCategory ? 'bg-amber-600 text-white shadow-lg' : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'}`}
          >
            All Items
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-6 py-3 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all ${selectedCategory === cat.id ? 'bg-amber-600 text-white shadow-lg' : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div className="text-center py-20 text-stone-500">Loading menu...</div>
        ) : menuItems.length === 0 ? (
          <div className="text-center py-20 bg-stone-900 rounded-3xl border border-stone-800">
            <Coffee className="w-12 h-12 text-stone-600 mx-auto mb-4" />
            <p className="text-stone-300 font-medium">No menu items found.</p>
            <p className="text-xs text-stone-500 mt-1">Try adjusting your search or category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {menuItems.map(item => (
              <div key={item.id} className="bg-stone-900 rounded-3xl border border-stone-800 overflow-hidden shadow-xl flex flex-col group hover:border-amber-500/40 transition-all">
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-stone-950/80 backdrop-blur-md px-4 py-1.5 rounded-full text-sm font-bold text-amber-400 border border-stone-800 shadow-md">
                    ₹{item.price.toFixed(2)}
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-stone-100">{item.name}</h3>
                    <p className="text-sm text-stone-400 mt-2 leading-relaxed">{item.description}</p>
                  </div>
                  <button
                    onClick={() => handleAddToCart(item)}
                    className={`w-full py-3 rounded-xl font-semibold text-sm transition-all shadow-md flex items-center justify-center space-x-2 ${addedId === item.id ? 'bg-emerald-600 text-white' : 'bg-amber-600 hover:bg-amber-500 text-white'}`}
                  >
                    {addedId === item.id ? (
                      <>
                        <Check className="w-5 h-5" />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
