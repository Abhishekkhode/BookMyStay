import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight, Star, Search, Sparkles } from 'lucide-react';
import { api } from '../api';

interface Hotel {
  id: number;
  name: string;
  location: string;
  description: string;
  imageUrls: string[];
}

// Fallback high-quality design images for demonstration if S3 link is broken or not set
const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1540548976849-655a40154493?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80',
];

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');


  // Fetch hotels catalog
  const { data: hotels = [], isLoading, error } = useQuery<Hotel[]>({
    queryKey: ['hotels'],
    queryFn: async () => {
      const res = await api.get('/api/catalog/hotels');
      return res.data;
    },
  });

  const filteredHotels = hotels.filter((hotel) =>
    hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hotel.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Framer Motion Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15
      }
    },
  };

  return (
    <div className="min-h-screen bg-premium-dark overflow-x-hidden">
      {/* Parallax Hero Banner */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden">
        {/* Parallax Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed scale-110"
          style={{ 
            backgroundImage: `url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1920&q=85')`,
            transform: 'translateZ(-10px)'
          }}
        />
        {/* Dark Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-premium-dark/40 via-premium-dark/70 to-premium-dark" />

        {/* Ambient Glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-premium-indigo/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-premium-gold/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex items-center justify-center gap-2 mb-4 text-premium-gold text-sm font-bold tracking-[0.3em] uppercase"
          >
            <Sparkles className="w-4 h-4 text-premium-gold animate-spin-slow" />
            Redefining Luxury Travel
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold font-display tracking-tight text-white mb-6 leading-tight"
          >
            Orchestrate Your <br />
            <span className="text-gold-gradient font-extrabold">Ultimate Escape</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-light"
          >
            Exquisite locations, customized accommodations, and immediate double-locking room reservations backed by high-traffic architecture.
          </motion.p>

          {/* Search Box Component */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="w-full max-w-xl mx-auto p-2 rounded-2xl glass-premium flex items-center gap-3"
          >
            <Search className="w-5 h-5 text-premium-gold ml-3 flex-shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by hotel name or location..."
              className="w-full bg-transparent border-none focus:outline-none text-white text-sm placeholder-slate-400 py-3"
            />
            <div className="hidden sm:block px-4 py-2 bg-slate-900 border border-white/5 text-xs text-slate-400 font-semibold tracking-wider uppercase rounded-xl">
              Catalog
            </div>
          </motion.div>
        </div>
      </section>

      {/* Catalog Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <h2 className="text-xs font-bold text-premium-gold uppercase tracking-[0.25em] mb-3">Our Destinations</h2>
            <h3 className="text-3xl md:text-4xl font-bold font-display text-white">Curated Collection</h3>
          </div>
          <p className="text-sm text-slate-400 mt-2 md:mt-0 max-w-xs font-light">
            Select a destination to explore available inventories and schedule booking locks.
          </p>
        </div>

        {isLoading ? (
          /* Stagger Skeleton Loader */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-2xl overflow-hidden border border-slate-900 bg-slate-950/20 p-4 space-y-4">
                <div className="h-56 rounded-xl shimmer-loader" />
                <div className="h-5 w-2/3 rounded shimmer-loader" />
                <div className="h-4 w-1/2 rounded shimmer-loader" />
                <div className="h-10 rounded-lg shimmer-loader" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 rounded-2xl glass-premium">
            <p className="text-red-400 text-lg mb-4">Failed to connect to backend catalog.</p>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Please make sure your Spring Boot backend application is running on port 8080.
            </p>
          </div>
        ) : filteredHotels.length === 0 ? (
          <div className="text-center py-20 rounded-2xl glass border border-white/5">
            <p className="text-slate-400 text-lg">No destinations match your search.</p>
          </div>
        ) : (
          /* Staggered Hotel Cards Grid */
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {filteredHotels.map((hotel, index) => {
              // Ensure we have a beautiful image
              const image = hotel.imageUrls && hotel.imageUrls.length > 0 && hotel.imageUrls[0].trim() !== '' 
                ? hotel.imageUrls[0] 
                : FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];

              return (
                <motion.div
                  key={hotel.id}
                  variants={cardVariants}
                  whileHover={{ y: -8, transition: { duration: 0.3 } }}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl glass hover:shadow-2xl hover:shadow-premium-gold/5 transition-all duration-300"
                >
                  <div>
                    {/* Hotel Image Wrapper */}
                    <div className="relative h-60 overflow-hidden">
                      <img
                        src={image}
                        alt={hotel.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
                      
                      {/* Location Badge */}
                      <span className="absolute top-4 left-4 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-slate-950/80 backdrop-blur-md border border-white/5">
                        <MapPin className="w-3.5 h-3.5 text-premium-gold" />
                        {hotel.location}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xl font-bold font-display text-white group-hover:text-premium-gold transition-colors duration-300">
                          {hotel.name}
                        </h4>
                        <div className="flex items-center gap-0.5 text-premium-gold text-sm font-semibold">
                          <Star className="w-4 h-4 fill-current" />
                          <span>4.9</span>
                        </div>
                      </div>
                      <p className="text-slate-400 text-xs leading-relaxed line-clamp-3 font-light mb-4">
                        {hotel.description || 'Experience high-end services, pristine architecture, and a dedicated workspace. Fully serviced private suites with secure booking guarantees.'}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-6 pt-0">
                    <button
                      onClick={() => navigate(`/hotels/${hotel.id}`)}
                      className="w-full flex items-center justify-center gap-2 py-3 border border-white/5 group-hover:border-premium-gold/30 hover:bg-premium-gold text-slate-300 hover:text-slate-950 text-xs font-bold tracking-widest uppercase rounded-xl transition-all duration-300"
                    >
                      Explore Rooms
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </section>
    </div>
  );
};
