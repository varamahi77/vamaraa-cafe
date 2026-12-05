import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Coffee, ShoppingCart, User, ClipboardList, LogOut, Shield, ChefHat, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { totalItemsCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-stone-900 text-stone-100 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white shadow-lg group-hover:bg-amber-500 transition-colors">
            <Coffee className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-bold tracking-tight text-amber-500">VAMARA</span>
            <span className="block text-xs text-stone-400 font-medium">Artisan Cafe & Kitchen</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
          <Link to="/" className="hover:text-amber-400 transition-colors">Home</Link>
          <Link to="/menu" className="hover:text-amber-400 transition-colors">Menu</Link>
          {user && user.role === 'CUSTOMER' && (
            <>
              <Link to="/orders" className="hover:text-amber-400 transition-colors">My Orders</Link>
            </>
          )}
        </nav>

        <div className="flex items-center space-x-4">
          {user && user.role === 'CUSTOMER' && (
            <Link to="/cart" className="relative p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-400 transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {totalItemsCount}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <div className="flex items-center space-x-4">
              <div className="hidden lg:block text-right">
                <p className="text-sm font-semibold text-stone-200">{user.fullName}</p>
                <p className="text-xs text-amber-500 uppercase tracking-wider">{user.role}</p>
              </div>

              {user.role === 'ADMIN' && (
                <Link to="/admin" className="p-2 rounded-xl bg-amber-600/20 text-amber-400 hover:bg-amber-600/30 transition-colors flex items-center space-x-1">
                  <Shield className="w-5 h-5" />
                  <span className="hidden sm:inline text-xs font-semibold">Admin</span>
                </Link>
              )}
              {user.role === 'KITCHEN' && (
                <Link to="/kitchen" className="p-2 rounded-xl bg-amber-600/20 text-amber-400 hover:bg-amber-600/30 transition-colors flex items-center space-x-1">
                  <ChefHat className="w-5 h-5" />
                  <span className="hidden sm:inline text-xs font-semibold">Kitchen</span>
                </Link>
              )}
              {user.role === 'SERVER' && (
                <Link to="/server" className="p-2 rounded-xl bg-amber-600/20 text-amber-400 hover:bg-amber-600/30 transition-colors flex items-center space-x-1">
                  <UtensilsCrossed className="w-5 h-5" />
                  <span className="hidden sm:inline text-xs font-semibold">Server</span>
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-red-400 transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-medium bg-amber-600 hover:bg-amber-500 text-white transition-colors shadow-md"
              >
                Sign In
              </Link>
              <Link
                to="/admin/login"
                className="hidden sm:inline-block px-3 py-2 rounded-xl text-xs font-medium bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors border border-stone-700"
              >
                Staff / Admin
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
