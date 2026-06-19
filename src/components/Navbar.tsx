import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, LogOut, ShieldAlert, LayoutDashboard, Home, History } from 'lucide-react';


interface NavbarProps {
  onOpenLogin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLogin }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full glass border-b border-white/5 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative p-2 rounded-xl bg-premium-gold/10 border border-premium-gold/20 group-hover:border-premium-gold/50 transition-all duration-300">
            <Sparkles className="w-5 h-5 text-premium-gold group-hover:rotate-12 transition-transform duration-300" />
            <div className="absolute inset-0 rounded-xl bg-premium-gold/5 animate-pulse" />
          </div>
          <span className="font-display font-bold tracking-widest text-lg text-white group-hover:text-premium-gold transition-colors duration-300">
            BOOK <span className="font-light text-slate-400">MY STAY</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            to="/"
            className={`flex items-center gap-2 text-sm font-semibold tracking-wide transition-all duration-300 ${
              isActive('/') 
                ? 'text-premium-gold' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" />
            Catalog
          </Link>

          {user && user.role === 'USER' && (
            <Link
              to="/history"
              className={`flex items-center gap-2 text-sm font-semibold tracking-wide transition-all duration-300 ${
                isActive('/history') 
                  ? 'text-premium-gold' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              My Bookings
            </Link>
          )}

          {user?.role === 'MANAGER' && (
            <Link
              to="/manager"
              className={`flex items-center gap-2 text-sm font-semibold tracking-wide transition-all duration-300 ${
                isActive('/manager') 
                  ? 'text-premium-gold' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
          )}
        </nav>

        {/* User Auth Section */}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              {/* User Meta Data */}
              <div className="hidden lg:flex flex-col text-right">
                <span className="text-sm font-medium text-slate-200">{user.email}</span>
                <span className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase tracking-widest mt-0.5">
                  {user.role === 'MANAGER' ? (
                    <>
                      <ShieldAlert className="w-3 h-3 text-premium-gold animate-pulse" />
                      <span className="text-premium-gold">Admin</span>
                    </>
                  ) : (
                    <span className="text-slate-400">Client</span>
                  )}
                </span>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 border border-white/5 hover:border-red-500/30 hover:bg-red-500/5 text-slate-400 hover:text-red-400 text-xs font-semibold tracking-wider uppercase rounded-lg transition-all duration-300"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-premium-gold to-amber-500 hover:from-amber-400 hover:to-premium-gold text-slate-950 text-xs font-bold tracking-wider uppercase rounded-lg shadow-md active:scale-95 transition-all duration-300"
            >
              Access Portal
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
