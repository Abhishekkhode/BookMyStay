import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, Sparkles, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, register } = useAuth();

  const handleClose = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields.');
      return;
    }

    if (!isLoginView && password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isLoginView) {
        const res = await login(email, password);
        toast.success(`Welcome back! Logged in as ${res.role.toLowerCase()}`);
        handleClose();
      } else {
        await register(email, password);
        toast.success('Registration successful! Please login.');
        setIsLoginView(true);
      }
    } catch {
      // Axios global interceptor handles showing specific error notifications
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 250 }}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl glass-premium flex flex-col md:flex-row min-h-[500px]"
          >
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 p-2 text-slate-400 hover:text-white rounded-full bg-slate-900/60 hover:bg-slate-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Column: Split-screen Graphic and Info */}
            <div className="relative md:w-1/2 bg-slate-950/60 p-10 flex flex-col justify-between overflow-hidden border-b md:border-b-0 md:border-r border-white/5">
              {/* Abstract decorative ambient lights */}
              <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,_rgba(99,102,241,0.1)_0%,_rgba(251,191,36,0.02)_50%,_transparent_100%)] pointer-events-none" />

              <div className="relative z-10">
                <div className="flex items-center gap-2 text-premium-gold font-display font-bold tracking-widest text-lg">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                  BOOKMYSTAY
                </div>
              </div>

              <div className="relative z-10 my-8">
                <h3 className="text-3xl font-bold font-display leading-tight text-white mb-4">
                  Experience <br />
                  <span className="text-gold-gradient font-semibold">Unmatched Luxury</span>
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Sign in to access custom inventory, exclusive rates, and orchestrate bookings with our atomic double-lock guarantees.
                </p>
              </div>

              <div className="relative z-10 text-xs text-slate-500">
                &copy; {new Date().getFullYear()} BookMyStay Group. All security guarantees enforced.
              </div>
            </div>

            {/* Right Column: Dynamic Form */}
            <div className="md:w-1/2 p-8 md:p-10 flex flex-col justify-center bg-slate-900/30">
              <h2 className="text-2xl font-bold font-display text-white mb-2">
                {isLoginView ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="text-xs text-slate-400 mb-6">
                {isLoginView
                  ? 'Sign in to access your details and complete bookings.'
                  : 'Register a new account to begin your journey.'}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email Input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-premium-gold focus:ring-1 focus:ring-premium-gold transition-all duration-300"
                      required
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-premium-gold focus:ring-1 focus:ring-premium-gold transition-all duration-300"
                      required
                    />
                  </div>
                </div>

                {/* Confirm Password Input (Register only) */}
                {!isLoginView && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-950/80 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-premium-gold focus:ring-1 focus:ring-premium-gold transition-all duration-300"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full relative mt-6 flex items-center justify-center gap-2 overflow-hidden bg-gradient-to-r from-premium-gold to-amber-500 hover:from-amber-400 hover:to-premium-gold text-slate-950 font-semibold text-sm py-3 rounded-lg shadow-lg active:scale-[0.99] transition-all disabled:opacity-50 duration-300"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      {isLoginView ? 'Sign In' : 'Create Account'}
                    </>
                  )}
                </button>
              </form>

              {/* View Switcher */}
              <div className="mt-6 text-center">
                <button
                  onClick={() => setIsLoginView(!isLoginView)}
                  className="text-xs text-slate-400 hover:text-premium-gold transition-colors"
                >
                  {isLoginView
                    ? "Don't have an account? Register"
                    : 'Already have an account? Login'}
                </button>
              </div>

              {/* Demo Credentials Alert */}
              <div className="mt-6 border border-white/5 bg-slate-950/50 rounded-lg p-3 text-[11px] text-slate-500 leading-relaxed">
                <span className="font-bold text-premium-gold">Demo Mode:</span> Use <code className="text-white">manager@hotel.com</code> / <code className="text-white">password</code> for dashboard control, or <code className="text-white">user@hotel.com</code> / <code className="text-white">password</code> for bookings.
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
