import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Calendar, Search, Sparkles, MapPin, Key, Home, Compass } from 'lucide-react';
import { api } from '../api';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Hotel {
  id: number;
  name: string;
  location: string;
}

interface Room {
  id: number;
  roomNumber: string;
  type: string;
  pricePerNight: number;
  hotel: Hotel;
}

interface Reservation {
  id: number;
  bookingIdentifier: string;
  room: Room;
  checkInDate: string;
  checkOutDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
}

export const BookingHistory: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();

  // Fetch client bookings
  const { data: bookings = [], isLoading, error } = useQuery<Reservation[]>({
    queryKey: ['userBookings', user?.email],
    queryFn: async () => {
      const res = await api.get('/api/bookings');
      return res.data;
    },
  });

  const filteredBookings = bookings.filter((b) =>
    b.bookingIdentifier.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.room?.roomNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.room?.hotel?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
  };

  return (
    <div className="min-h-screen bg-premium-dark py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 pb-6 border-b border-white/5 gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-white">My Bookings</h1>
            <p className="text-xs text-slate-400 mt-1 font-light">
              Review your transactional history and live booking reservations.
            </p>
          </div>
          <Sparkles className="w-6 h-6 text-premium-gold/30 animate-pulse hidden sm:block" />
        </div>

        {/* Search filter */}
        <div className="flex items-center gap-3 max-w-sm px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl mb-8">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Booking ID, Hotel, or Suite..."
            className="bg-transparent border-none focus:outline-none text-xs text-white placeholder-slate-600 w-full"
          />
        </div>

        {isLoading ? (
          /* Shimmer Skeleton Loader */
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-32 rounded-2xl border border-slate-900 bg-slate-950/20 p-6 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-6 w-1/4 rounded shimmer-loader" />
                  <div className="h-4 w-1/3 rounded shimmer-loader" />
                </div>
                <div className="h-10 w-28 rounded-xl shimmer-loader" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 rounded-2xl border border-white/5 bg-slate-950/20">
            <p className="text-red-400 text-sm">Error connecting to server. Please try again.</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          /* Empty State */
          <div className="text-center py-20 rounded-3xl glass border border-white/5 space-y-6">
            <Compass className="w-12 h-12 text-slate-500 mx-auto animate-pulse" />
            <div>
              <h3 className="text-lg font-bold text-white mb-2">No Bookings Found</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto font-light">
                You do not have any active or past booking logs under this account. Explore the catalog to schedule your first lock.
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-premium-gold to-amber-500 hover:from-amber-400 hover:to-premium-gold text-slate-950 text-xs font-bold tracking-wider uppercase rounded-xl transition-all duration-300 shadow-lg"
            >
              <Home className="w-4 h-4" />
              Explore Catalog
            </Link>
          </div>
        ) : (
          /* Bookings Grid list */
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 gap-6"
          >
            {filteredBookings.map((b) => {
              const checkIn = new Date(b.checkInDate);
              const checkOut = new Date(b.checkOutDate);
              const totalDays = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24)) || 1;
              const estTotal = (b.room?.pricePerNight || 0) * totalDays;

              return (
                <motion.div
                  key={b.id}
                  variants={cardVariants}
                  whileHover={{ y: -2, transition: { duration: 0.2 } }}
                  className="rounded-2xl glass p-6 border border-white/5 hover:border-premium-gold/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all duration-300"
                >
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-mono font-bold text-premium-gold tracking-widest bg-premium-gold/10 border border-premium-gold/20 px-3 py-1 rounded-lg">
                        {b.bookingIdentifier}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                        b.status === 'CONFIRMED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        b.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {b.status}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xl font-bold font-display text-white">
                        {b.room?.hotel?.name || 'Luxury Destination'}
                      </h4>
                      <p className="flex items-center gap-1 text-xs text-slate-400 font-light">
                        <MapPin className="w-3.5 h-3.5 text-premium-gold" />
                        {b.room?.hotel?.location}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400 pt-2 border-t border-white/5 font-light">
                      <span className="flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-premium-gold" />
                        Suite {b.room?.roomNumber} ({b.room?.type})
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-premium-gold" />
                        {b.checkInDate} to {b.checkOutDate} ({totalDays} Nights)
                      </span>
                    </div>
                  </div>

                  <div className="flex md:flex-col items-end justify-between md:justify-center w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-white/5">
                    <div className="text-right">
                      <span className="text-slate-500 text-[10px] uppercase font-semibold tracking-wider block">Total Transaction</span>
                      <span className="text-2xl font-bold font-display text-white">${estTotal.toLocaleString()}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
};
