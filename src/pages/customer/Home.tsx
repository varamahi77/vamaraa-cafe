import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Utensils, Clock, ShieldCheck, ArrowRight, Sparkles, Star } from 'lucide-react';
import { MenuItem, Category } from '../../types';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=1200'
];

export const Home: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveImageIndex(prev => (prev + 1) % HERO_IMAGES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, menuRes] = await Promise.all([
          api.get('/categories'),
          api.get('/menu?available=true')
        ]);
        setCategories(catRes.data);
        setFeaturedItems(menuRes.data.slice(0, 4));
      } catch (err) {
        console.error('Error fetching home data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="bg-stone-950 text-stone-100 min-h-screen">
      {/* Hero Section with Running Images Carousel */}
      <section className="relative overflow-hidden py-24 lg:py-36 bg-gradient-to-b from-stone-900 to-stone-950 border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center space-x-2 bg-amber-600/10 text-amber-500 px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase border border-amber-500/20 shadow-inner">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>Artisan Coffee & Gourmet Kitchen</span>
              </div>
              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-stone-100 leading-tight">
                Freshly Brewed & <span className="text-amber-500">Crafted to Perfection</span>
              </h1>
              <p className="text-lg text-stone-400">
                Experience gourmet cafe dining with instant table ordering, real-time kitchen tracking, and lightning-fast server delivery.
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
                <Link
                  to="/menu"
                  className="px-8 py-4 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-2xl shadow-xl transition-all flex items-center justify-center space-x-2 group"
                >
                  <span>Explore Menu</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/login"
                  className="px-8 py-4 bg-stone-900 hover:bg-stone-800 text-stone-200 font-semibold rounded-2xl border border-stone-800 transition-all flex items-center justify-center"
                >
                  Sign In / Register
                </Link>
              </div>
            </div>

            {/* Running Images Carousel Card */}
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden border border-stone-800 shadow-2xl aspect-video lg:aspect-square">
                {HERO_IMAGES.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt="Cafe Atmosphere"
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${idx === activeImageIndex ? 'opacity-100 scale-105' : 'opacity-0 scale-100'}`}
                  />
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent opacity-80" />
                
                {/* Carousel indicators */}
                <div className="absolute top-6 right-6 flex space-x-2 z-20">
                  {HERO_IMAGES.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${idx === activeImageIndex ? 'bg-amber-500 w-8' : 'bg-stone-500/60'}`}
                    />
                  ))}
                </div>

                <div className="absolute bottom-6 left-6 right-6 bg-stone-900/90 backdrop-blur-md p-4 rounded-2xl border border-stone-800 flex items-center justify-between z-20">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-stone-200">Average Prep Time</p>
                      <p className="text-xs text-amber-500 font-medium">12-15 Minutes Live</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1 text-amber-400">
                      <Star className="w-4 h-4 fill-amber-400" />
                      <span className="font-bold text-sm">4.9 / 5.0</span>
                    </div>
                    <p className="text-xs text-stone-400">Over 2,500 Reviews</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-stone-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-stone-900 p-8 rounded-3xl border border-stone-800 shadow-xl space-y-4 hover:border-amber-500/50 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-amber-600/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                <Coffee className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-stone-100">Artisan Coffee & Cuisine</h3>
              <p className="text-sm text-stone-400">
                Handcrafted espresso drinks, freshly baked pastries, and gourmet chef-prepared dishes made with premium ingredients.
              </p>
            </div>
            <div className="bg-stone-900 p-8 rounded-3xl border border-stone-800 shadow-xl space-y-4 hover:border-amber-500/50 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-amber-600/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                <Clock className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-stone-100">Live Order Tracking</h3>
              <p className="text-sm text-stone-400">
                Watch your order progress in real time from kitchen acceptance to preparation, readiness, and server delivery.
              </p>
            </div>
            <div className="bg-stone-900 p-8 rounded-3xl border border-stone-800 shadow-xl space-y-4 hover:border-amber-500/50 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-amber-600/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                <Utensils className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-stone-100">Dine-in & Takeaway</h3>
              <p className="text-sm text-stone-400">
                Seamless table selection for dine-in guests or quick takeaway ordering with flexible cash or counter payment options.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Menu Items */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-stone-100">Featured Menu</h2>
            <p className="text-sm text-stone-400 mt-2">Discover our most popular artisan dishes and beverages</p>
          </div>
          <Link to="/menu" className="text-amber-500 hover:text-amber-400 font-semibold text-sm flex items-center space-x-1">
            <span>View Full Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-stone-500">Loading menu...</div>
        ) : featuredItems.length === 0 ? (
          <div className="text-center py-16 bg-stone-900 rounded-3xl border border-stone-800">
            <Coffee className="w-12 h-12 text-stone-600 mx-auto mb-4" />
            <p className="text-stone-300 font-medium">No menu items available yet.</p>
            <p className="text-xs text-stone-500 mt-1">Admin can add menu items from the admin dashboard.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredItems.map(item => (
              <div key={item.id} className="bg-stone-900 rounded-3xl border border-stone-800 overflow-hidden shadow-xl flex flex-col group hover:border-amber-500/40 transition-all">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-stone-950/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-amber-400 border border-stone-800 shadow-md">
                    ₹{item.price.toFixed(2)}
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-stone-100">{item.name}</h3>
                    <p className="text-xs text-stone-400 mt-1 line-clamp-2">{item.description}</p>
                  </div>
                  <button
                    onClick={() => addToCart(item, 1)}
                    className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl text-sm transition-colors shadow-md flex items-center justify-center space-x-2"
                  >
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
