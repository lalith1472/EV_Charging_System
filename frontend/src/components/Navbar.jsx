import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, UserCircle, LogOut, Map, Calendar, History, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 h-20 z-50 glass-header"
    >
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="p-2 bg-brand-500/10 rounded-xl group-hover:bg-brand-500/20 transition-colors">
            <Zap className="w-6 h-6 text-brand-500" />
          </div>
          <span className="text-xl font-bold text-surface-900 tracking-tight">
            Volt<span className="text-brand-500">Charge</span>
          </span>
        </Link>
        
        <div className="flex items-center gap-4">
          {token ? (
            <>
              <Link to="/stations" className="text-sm font-semibold text-surface-600 hover:text-brand-500 transition-colors px-4 py-2 flex items-center gap-2">
                <Map className="w-4 h-4" /> Map
              </Link>
              <Link to="/reservations" className="text-sm font-semibold text-surface-600 hover:text-brand-500 transition-colors px-4 py-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Bookings
              </Link>
              <Link to="/history" className="text-sm font-semibold text-surface-600 hover:text-brand-500 transition-colors px-4 py-2 flex items-center gap-2 hidden md:flex">
                <History className="w-4 h-4" /> History
              </Link>
              <Link to="/vehicles" className="text-sm font-semibold text-surface-600 hover:text-brand-500 transition-colors px-4 py-2 hidden sm:block">
                Vehicles
              </Link>
              {user?.role === 'Admin' && (
                <Link to="/admin" className="text-sm font-semibold text-surface-600 hover:text-brand-500 transition-colors px-4 py-2 flex items-center gap-2 hidden md:flex">
                  <BarChart2 className="w-4 h-4" /> Admin
                </Link>
              )}
              <Link to="/dashboard" className="text-sm font-semibold text-surface-600 hover:text-brand-500 transition-colors px-4 py-2 hidden sm:block">
                Dashboard
              </Link>
              <div className="flex items-center gap-2 pl-4 border-l border-surface-200">
                <UserCircle className="w-5 h-5 text-brand-500" />
                <span className="text-sm font-semibold text-surface-900 truncate max-w-[100px]">{user?.name}</span>
                <button 
                  onClick={handleLogout}
                  className="ml-2 p-2 text-surface-400 hover:text-red-500 transition-colors rounded-xl hover:bg-red-50"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold text-surface-600 hover:text-brand-500 transition-colors px-4 py-2">
                Login
              </Link>
              <Link to="/register" className="btn-primary py-2.5 px-6 text-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
