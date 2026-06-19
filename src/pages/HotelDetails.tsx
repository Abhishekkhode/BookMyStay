import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, Wifi, Tv, Coffee, Sparkles, CreditCard } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

interface Room {
  id: number;
  roomNumber: string;
  type: string;
  pricePerNight: number;
  available: boolean;
}

interface Hotel {
  id: number;
  name: string;
  location: string;
  description: string;
  imageUrls: string[];
}

interface HotelDetailsProps {
  onOpenLogin: () => void;
}

export const HotelDetails: React.FC<HotelDetailsProps> = ({ onOpenLogin }) => {
  const { hotelId } = useParams<{ hotelId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const formatDate = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const getTodayString = () => formatDate(new Date());
  const getTomorrowString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return formatDate(tomorrow);
  };

  const getNextDayString = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 1);
    return formatDate(date);
  };

  const [checkInDate, setCheckInDate] = useState(getTodayString());
  const [checkOutDate, setCheckOutDate] = useState(getTomorrowString());

  const handleCheckInChange = (val: string) => {
    setCheckInDate(val);
    const nextDay = getNextDayString(val);
    if (checkOutDate <= val) {
      setCheckOutDate(nextDay);
    }
  };

  // Fetch hotel info (from local query cache or direct get)
  const { data: hotel } = useQuery<Hotel>({
    queryKey: ['hotel', hotelId],
    queryFn: async () => {
      // Find within all hotels to prevent adding redundant endpoints
      const res = await api.get('/api/catalog/hotels');
      const found = res.data.find((h: Hotel) => h.id === Number(hotelId));
      if (!found) throw new Error('Hotel not found');
      return found;
    },
  });

  // Fetch rooms list from Redis-cached API
  const { data: rooms = [], isLoading } = useQuery<Room[]>({
    queryKey: ['rooms', hotelId, checkInDate, checkOutDate],
    queryFn: async () => {
      const res = await api.get(`/api/catalog/hotels/${hotelId}/rooms`, {
        params: {
          checkIn: checkInDate,
          checkOut: checkOutDate,
        }
      });
      return res.data;
    },
    enabled: !!hotelId && !!checkInDate && !!checkOutDate,
  });

  const handleBookRoom = (room: Room) => {
    if (!user) {
      onOpenLogin();
    } else {
      // Navigate to checkout and pass the selected room and hotel details along with search dates
      navigate('/checkout', { 
        state: { 
          room,
          hotel,
          checkInDate,
          checkOutDate
        } 
      });
    }
  };

  // Page Transitions (Slides into detailed view)
  const pageVariants = {
    initial: { opacity: 0, x: 100 },
    animate: { 
      opacity: 1, 
      x: 0,
      transition: {
        type: 'spring',
        damping: 20,
        stiffness: 100
      }
    },
    exit: { opacity: 0, x: -100 }
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen bg-premium-dark py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto">
        {/* Back navigation */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-premium-gold mb-8 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Catalog
        </button>

        {/* Hotel Detail Banner */}
        {hotel && (
          <div className="relative rounded-3xl overflow-hidden glass border border-white/5 p-8 md:p-12 mb-12 flex flex-col md:flex-row gap-8 items-start">
            {/* Gallery Section */}
            <div className="w-full md:w-2/5 flex flex-col gap-3">
              <div className="w-full h-52 rounded-2xl overflow-hidden border border-white/10 relative bg-slate-950">
                <img
                  src={hotel.imageUrls && hotel.imageUrls.length > 0
                    ? hotel.imageUrls[activeImageIdx] || hotel.imageUrls[0]
                    : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'
                  }
                  alt={hotel.name}
                  className="w-full h-full object-cover transition-all duration-300"
                />
              </div>
              
              {/* Thumbnail Gallery Row */}
              {hotel.imageUrls && hotel.imageUrls.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
                  {hotel.imageUrls.map((url, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative w-16 h-12 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${
                        activeImageIdx === idx ? 'border-premium-gold scale-95' : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1">
              <span className="text-xs font-bold text-premium-gold uppercase tracking-[0.2em] mb-2 block">
                {hotel.location}
              </span>
              <h1 className="text-3xl md:text-4xl font-bold font-display text-white mb-4">
                {hotel.name}
              </h1>
              <p className="text-slate-300 text-sm leading-relaxed font-light">
                {hotel.description || 'Welcome to BookMyStay. Experience fully automated, highly secure lodgings matching the demands of modern travelers.'}
              </p>
            </div>
          </div>
        )}

        {/* Rooms Inventory */}
        <div>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h2 className="text-2xl font-bold font-display text-white">Available Suites</h2>
              <p className="text-xs text-slate-500 mt-1">Real-time room availability powered by high-speed memory cache locks.</p>
            </div>
            <span className="text-[10px] font-bold tracking-widest text-premium-gold uppercase bg-premium-gold/15 border border-premium-gold/30 px-3 py-1.5 rounded-full flex items-center gap-1.5 animate-pulse">
              <Sparkles className="w-3.5 h-3.5" />
              Redis Live Sync
            </span>
          </div>

          {/* Date Selector Row */}
          <div className="glass-premium border border-white/5 p-5 rounded-2xl mb-8 flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Check-In Date</label>
              <input
                type="date"
                value={checkInDate}
                min={getTodayString()}
                onChange={(e) => handleCheckInChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-premium-gold transition-all duration-300"
              />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Check-Out Date</label>
              <input
                type="date"
                value={checkOutDate}
                min={getNextDayString(checkInDate)}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-premium-gold transition-all duration-300"
              />
            </div>
          </div>

          {isLoading ? (
            /* Shimmer Skeleton Loaders */
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-32 rounded-2xl border border-slate-900 bg-slate-950/20 p-6 flex items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="h-6 w-1/4 rounded shimmer-loader" />
                    <div className="h-4 w-1/3 rounded shimmer-loader" />
                  </div>
                  <div className="h-10 w-28 rounded-xl shimmer-loader" />
                </div>
              ))}
            </div>
          ) : rooms.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-white/5 bg-slate-900/10">
              <p className="text-slate-400">All rooms are currently reserved in this hotel.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {rooms.map((room) => (
                <motion.div
                  key={room.id}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  className="rounded-2xl glass p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-white/5 hover:border-premium-gold/20 transition-all duration-300"
                >
                  {/* Left: Info */}
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-bold font-display text-white">
                        Suite {room.roomNumber}
                      </span>
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-premium-gold">
                        {room.type}
                      </span>
                    </div>

                    {/* Features list */}
                    <div className="flex items-center gap-4 text-xs text-slate-400 mt-3">
                      <span className="flex items-center gap-1">
                        <Wifi className="w-3.5 h-3.5 text-premium-gold" /> High-Speed Wifi
                      </span>
                      <span className="flex items-center gap-1">
                        <Tv className="w-3.5 h-3.5 text-premium-gold" /> Smart TV
                      </span>
                      <span className="flex items-center gap-1">
                        <Coffee className="w-3.5 h-3.5 text-premium-gold" /> Mini Bar
                      </span>
                    </div>
                  </div>

                  {/* Right: Price & CTA */}
                  <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-white/5">
                    <div>
                      <span className="text-2xl font-bold font-display text-premium-gold">
                        ${room.pricePerNight}
                      </span>
                      <span className="text-xs text-slate-500 block text-right">/ night</span>
                    </div>

                    <button
                      onClick={() => handleBookRoom(room)}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-premium-gold to-amber-500 hover:from-amber-400 hover:to-premium-gold text-slate-950 text-xs font-bold tracking-wider uppercase rounded-xl shadow-md active:scale-[0.98] transition-all duration-300"
                    >
                      <CreditCard className="w-4 h-4" />
                      Book Now
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
