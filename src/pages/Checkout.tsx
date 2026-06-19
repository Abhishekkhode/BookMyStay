import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, CreditCard, ArrowLeft, ShieldCheck, Home } from 'lucide-react';
import { api } from '../api';

interface Room {
  id: number;
  roomNumber: string;
  type: string;
  pricePerNight: number;
}

interface Hotel {
  id: number;
  name: string;
  location: string;
}

export const Checkout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Retrieve selected room & hotel from state
  const state = location.state as { room?: Room; hotel?: Hotel; checkInDate?: string; checkOutDate?: string } | null;
  const room = state?.room;
  const hotel = state?.hotel;

  // Helper functions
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

  // Form State
  const [checkInDate, setCheckInDate] = useState(state?.checkInDate || getTodayString());
  const [checkOutDate, setCheckOutDate] = useState(state?.checkOutDate || getTomorrowString());
  const [totalNights, setTotalNights] = useState(1);
  const [isBookingLoading, setIsBookingLoading] = useState(false);
  const [bookingSuccessData, setBookingSuccessData] = useState<{ bookingIdentifier: string } | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  // Live availability checks
  const [isDateAvailable, setIsDateAvailable] = useState(true);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);

  const handleCheckInChange = (val: string) => {
    setCheckInDate(val);
    const nextDay = getNextDayString(val);
    if (checkOutDate <= val) {
      setCheckOutDate(nextDay);
    }
  };

  // Check availability when dates change
  useEffect(() => {
    if (room?.id && checkInDate && checkOutDate) {
      const checkAvailability = async () => {
        setIsCheckingAvailability(true);
        try {
          const res = await api.get(`/api/catalog/rooms/${room.id}/check-availability`, {
            params: {
              checkIn: checkInDate,
              checkOut: checkOutDate,
            }
          });
          setIsDateAvailable(res.data);
        } catch (error) {
          console.error("Failed to check room availability", error);
        } finally {
          setIsCheckingAvailability(false);
        }
      };

      checkAvailability();
    }
  }, [room?.id, checkInDate, checkOutDate]);

  // Calculate nights whenever dates change
  useEffect(() => {
    if (checkInDate && checkOutDate) {
      const start = new Date(checkInDate);
      const end = new Date(checkOutDate);
      const diffTime = end.getTime() - start.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setTotalNights(diffDays > 0 ? diffDays : 1);
    }
  }, [checkInDate, checkOutDate]);

  if (!room || !hotel) {
    return (
      <div className="min-h-screen bg-premium-dark flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center glass border border-white/5 p-8 rounded-2xl">
          <p className="text-slate-400 mb-6 font-light">No room selected. Please return to the catalog to choose a room.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-premium-gold to-amber-500 hover:from-amber-400 hover:to-premium-gold text-slate-950 text-xs font-bold tracking-wider uppercase rounded-xl transition-all duration-300"
          >
            <Home className="w-4 h-4" />
            Go to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBookingLoading(true);
    setIsShaking(false);

    try {
      const response = await api.post('/api/bookings/create', {
        roomId: room.id,
        checkInDate,
        checkOutDate,
      });

      // Success
      setBookingSuccessData({
        bookingIdentifier: response.data.bookingIdentifier || 'BKG-SUCCESS',
      });
    } catch (error: any) {
      if (error.response?.status === 409) {
        // Trigger shake effect
        setIsShaking(true);
        // Reset shake after 400ms
        setTimeout(() => setIsShaking(false), 400);
      }
    } finally {
      setIsBookingLoading(false);
    }
  };

  // Render Success Screen
  if (bookingSuccessData) {
    return (
      <div className="min-h-screen bg-premium-dark flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', damping: 20, stiffness: 100 }}
          className="max-w-md w-full glass-premium border border-emerald-500/25 p-8 md:p-10 rounded-3xl text-center space-y-6 relative overflow-hidden"
        >
          {/* Animated SVG Checkmark */}
          <div className="flex justify-center mb-6">
            <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
              <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
              <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
            </svg>
          </div>

          <h2 className="text-2xl font-bold font-display text-white">Booking Confirmed!</h2>
          <p className="text-xs text-slate-400 leading-relaxed font-light">
            Your double-lock database execution is complete. Your suite is reserved under transaction code:
          </p>

          <div className="bg-slate-950/80 border border-emerald-500/10 rounded-xl py-3 px-4 font-mono font-bold text-premium-gold tracking-widest text-lg">
            {bookingSuccessData.bookingIdentifier}
          </div>

          <p className="text-[11px] text-slate-500">
            A confirmation receipt and JWT details have been logged. Access key is generated.
          </p>

          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-gradient-to-r from-premium-gold to-amber-500 hover:from-amber-400 hover:to-premium-gold text-slate-950 text-xs font-bold tracking-wider uppercase rounded-xl transition-all duration-300"
          >
            Return to Catalog
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-premium-dark py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-premium-gold mb-8 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Cancel and Go Back
        </button>

        <h1 className="text-3xl font-bold font-display text-white mb-2">Secure Checkout</h1>
        <p className="text-xs text-slate-500 mb-8">Enter your scheduling dates to execute booking transactional locks.</p>

        {/* 2-Column Checkout Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Input Dates & Details */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              className={`glass border border-white/5 rounded-3xl p-6 md:p-8 space-y-6 ${isShaking ? 'animate-shake border-red-500/30 bg-red-500/5' : ''}`}
              animate={isShaking ? { x: [-10, 10, -10, 10, -5, 5, 0] } : {}}
              transition={{ duration: 0.4 }}
            >
              <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-premium-gold" />
                Schedule Dates
              </h3>

              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Check-In Date
                    </label>
                    <input
                      type="date"
                      value={checkInDate}
                      min={getTodayString()}
                      onChange={(e) => handleCheckInChange(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-premium-gold transition-all duration-300"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Check-Out Date
                    </label>
                    <input
                      type="date"
                      value={checkOutDate}
                      min={getNextDayString(checkInDate)}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-premium-gold transition-all duration-300"
                      required
                    />
                  </div>
                </div>

                {/* Real-time Availability Check warning banner */}
                {!isDateAvailable && (
                  <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 font-semibold flex items-center gap-2 mt-4">
                    <span>⚠️ This room is already reserved for the selected dates!</span>
                  </div>
                )}

                <div className="pt-6 border-t border-white/5 mt-6">
                  <button
                    type="submit"
                    disabled={isBookingLoading || !isDateAvailable || isCheckingAvailability}
                    className="w-full relative flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-premium-gold to-amber-500 hover:from-amber-400 hover:to-premium-gold text-slate-950 font-bold text-xs tracking-wider uppercase rounded-xl shadow-lg active:scale-[0.99] disabled:opacity-50 transition-all duration-300"
                  >
                    {isBookingLoading ? (
                      <>
                        <div className="w-4 h-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                        Acquiring Database Locks...
                      </>
                    ) : isCheckingAvailability ? (
                      <>
                        <div className="w-4 h-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                        Checking Availability...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        Confirm Booking
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>

            {/* Guarantees Box */}
            <div className="border border-white/5 bg-slate-950/20 rounded-2xl p-5 flex items-start gap-4">
              <ShieldCheck className="w-8 h-8 text-premium-gold flex-shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Guaranteed Double-Lock Protection</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed font-light">
                  BookMyStay implements atomic room lock checks. In the event of a conflict, your payment request is aborted, and a 409 response is returned instantly without side effects.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Booking Summary Column */}
          <div className="lg:col-span-5">
            <div className="glass-premium border border-premium-gold/10 rounded-3xl p-6 md:p-8 space-y-6">
              <h3 className="text-lg font-bold font-display text-white">Booking Summary</h3>

              <div className="border-b border-white/5 pb-4">
                <span className="text-[10px] font-bold text-premium-gold uppercase tracking-wider block mb-1">
                  {hotel.location}
                </span>
                <span className="text-lg font-bold text-white font-display">
                  {hotel.name}
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Suite Number:</span>
                  <span className="text-white font-semibold">{room.roomNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Room Type:</span>
                  <span className="text-white font-semibold">{room.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Rate:</span>
                  <span className="text-white font-semibold">${room.pricePerNight} / night</span>
                </div>
                <div className="flex justify-between border-t border-white/5 pt-3">
                  <span className="text-slate-400">Nights Selected:</span>
                  <span className="text-white font-semibold">{totalNights}</span>
                </div>
              </div>

              {/* Total Calculation */}
              <div className="bg-slate-950/80 border border-white/5 rounded-xl p-4 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Est. Cost</span>
                <span className="text-2xl font-bold font-display text-premium-gold">
                  ${(room.pricePerNight * totalNights).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
