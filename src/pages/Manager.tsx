import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, Plus, LayoutGrid, Key, ShieldAlert, Sparkles, MapPin, AlignLeft, DollarSign, Image as ImageIcon, Trash2, UploadCloud, Users, CalendarCheck, XCircle, Search } from 'lucide-react';
import { api } from '../api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

interface Hotel {
  id: number;
  name: string;
  location: string;
  description: string;
  imageUrls: string[];
}

interface User {
  id: number;
  email: string;
  role: string;
  createdAt: string;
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
  user: User;
  room: Room;
  checkInDate: string;
  checkOutDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
}

export const Manager: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'create_hotel' | 'create_room' | 'manage_images' | 'manage_bookings' | 'manage_clients'>('manage_bookings');

  // Form State: Create Hotel
  const [hotelName, setHotelName] = useState('');
  const [hotelLocation, setHotelLocation] = useState('');
  const [hotelDesc, setHotelDesc] = useState('');

  // Form State: Create Room
  const [selectedHotelId, setSelectedHotelId] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [roomType, setRoomType] = useState('DELUXE');
  const [roomPrice, setRoomPrice] = useState('');

  // Form State: Manage Images
  const [selectedImgHotelId, setSelectedImgHotelId] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Search/Filters
  const [bookingSearch, setBookingSearch] = useState('');
  const [clientSearch, setClientSearch] = useState('');

  // 1. Fetch hotels
  const { data: hotels = [] } = useQuery<Hotel[]>({
    queryKey: ['hotels'],
    queryFn: async () => {
      const res = await api.get('/api/catalog/hotels');
      return res.data;
    },
  });

  // 2. Fetch bookings (Manager Specific)
  const { data: bookings = [], isLoading: isLoadingBookings } = useQuery<Reservation[]>({
    queryKey: ['managerBookings', user?.email],
    queryFn: async () => {
      const res = await api.get('/api/manager/bookings');
      return res.data;
    },
  });

  // 3. Fetch users
  const { data: users = [], isLoading: isLoadingUsers } = useQuery<User[]>({
    queryKey: ['managerUsers', user?.email],
    queryFn: async () => {
      const res = await api.get('/api/manager/users');
      return res.data;
    },
  });

  const activeImgHotel = hotels.find((h) => h.id === Number(selectedImgHotelId));

  // Mutation: Create Hotel
  const createHotelMutation = useMutation({
    mutationFn: async (payload: { name: string; location: string; description: string }) => {
      const res = await api.post('/api/manager/hotels', payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Destination Hotel created successfully!');
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
      setHotelName('');
      setHotelLocation('');
      setHotelDesc('');
    },
  });

  // Mutation: Create Room
  const createRoomMutation = useMutation({
    mutationFn: async (payload: { hotelId: number; roomNumber: string; type: string; price: number }) => {
      const res = await api.post(`/api/manager/hotels/${payload.hotelId}/rooms`, null, {
        params: {
          roomNumber: payload.roomNumber,
          type: payload.type,
          price: payload.price,
        },
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Suite added to inventory catalog!');
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      setRoomNumber('');
      setRoomPrice('');
    },
  });

  // Mutation: Upload Hotel Image via S3 Presigned URL (Direct Upload)
  const uploadImageMutation = useMutation({
    mutationFn: async (payload: { hotelId: number; file: File }) => {
      // 1. Get presigned URL from backend (passing contentLength for validation)
      const presignRes = await api.get('/api/manager/hotels/presign-upload', {
        params: {
          filename: payload.file.name,
          contentType: payload.file.type,
          contentLength: payload.file.size,
        },
      });
      const { presignedUrl, publicUrl } = presignRes.data;

      // 2. Upload the file directly to AWS S3 using PUT
      const uploadResponse = await fetch(presignedUrl, {
        method: 'PUT',
        body: payload.file,
        headers: {
          'Content-Type': payload.file.type,
          'Content-Length': payload.file.size.toString(),
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload image directly to Amazon S3');
      }

      // 3. Register the public URL in our database
      const res = await api.post(`/api/manager/hotels/${payload.hotelId}/images/register`, null, {
        params: {
          imageUrl: publicUrl,
        },
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Image uploaded successfully directly to S3!');
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
      setSelectedFile(null);
      const fileInput = document.getElementById('hotel-image-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    },
    onError: (err: any) => {
      const errMsg = err.response?.data?.error || err.message || 'Failed to upload image';
      toast.error(errMsg);
    },
  });
  // Mutation: Delete Hotel Image
  const deleteImageMutation = useMutation({
    mutationFn: async (payload: { hotelId: number; imageUrl: string }) => {
      const res = await api.delete(`/api/manager/hotels/${payload.hotelId}/images`, {
        params: {
          imageUrl: payload.imageUrl,
        },
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Image permanently removed from AWS S3!');
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
    },
  });

  // Mutation: Update Booking Status
  const updateStatusMutation = useMutation({
    mutationFn: async (payload: { bookingId: number; status: 'CONFIRMED' | 'CANCELLED' }) => {
      const res = await api.put(`/api/manager/bookings/${payload.bookingId}/status`, null, {
        params: {
          status: payload.status,
        },
      });
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(`Booking status updated to ${data.status}!`);
      queryClient.invalidateQueries({ queryKey: ['managerBookings'] });
      // Invalidate room inventories too since availability might have changed
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
  });

  const handleCreateHotel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelName || !hotelLocation || !hotelDesc) {
      toast.error('Please fill in all hotel details.');
      return;
    }
    createHotelMutation.mutate({
      name: hotelName,
      location: hotelLocation,
      description: hotelDesc,
    });
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHotelId || !roomNumber || !roomPrice) {
      toast.error('Please complete all room fields.');
      return;
    }
    createRoomMutation.mutate({
      hotelId: Number(selectedHotelId),
      roomNumber,
      type: roomType,
      price: Number(roomPrice),
    });
  };

  const handleUploadImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedImgHotelId || !selectedFile) {
      toast.error('Select a hotel and choose a file to upload.');
      return;
    }
    // Client-side file size constraint check (50MB limit)
    if (selectedFile.size > 50 * 1024 * 1024) {
      toast.error('File size exceeds the maximum limit of 50MB.');
      return;
    }
    uploadImageMutation.mutate({
      hotelId: Number(selectedImgHotelId),
      file: selectedFile,
    });
  };

  const handleDeleteImage = (imageUrl: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this S3 image?')) return;
    deleteImageMutation.mutate({
      hotelId: Number(selectedImgHotelId),
      imageUrl,
    });
  };

  // Metrics Calculations
  const statsBookings = bookings.length;
  const statsPending = bookings.filter((b) => b.status === 'PENDING').length;
  const statsConfirmed = bookings.filter((b) => b.status === 'CONFIRMED').length;
  const statsClients = users.filter((u) => u.role === 'USER').length;

  const filteredBookings = bookings.filter((b) =>
    b.bookingIdentifier.toLowerCase().includes(bookingSearch.toLowerCase()) ||
    b.user?.email.toLowerCase().includes(bookingSearch.toLowerCase()) ||
    b.room?.roomNumber.toLowerCase().includes(bookingSearch.toLowerCase())
  );

  const filteredClients = users.filter((u) =>
    u.email.toLowerCase().includes(clientSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(clientSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-premium-dark flex flex-col md:flex-row">
      {/* Sidebar Panel */}
      <aside className="w-full md:w-64 bg-slate-950/60 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between p-6">
        <div className="space-y-8">
          <div className="flex items-center gap-2 text-premium-gold font-display font-bold uppercase tracking-widest text-sm">
            <ShieldAlert className="w-4 h-4 animate-pulse" />
            Control Center
          </div>

          {/* Navigation Items */}
          <div className="space-y-1">
            <button
              onClick={() => setActiveTab('manage_bookings')}
              className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 ${
                activeTab === 'manage_bookings'
                  ? 'bg-premium-gold text-slate-950 shadow-lg shadow-premium-gold/15'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              Manage Bookings
            </button>

            <button
              onClick={() => setActiveTab('manage_clients')}
              className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 ${
                activeTab === 'manage_clients'
                  ? 'bg-premium-gold text-slate-950 shadow-lg shadow-premium-gold/15'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              Client Directory
            </button>

            <button
              onClick={() => setActiveTab('create_hotel')}
              className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 ${
                activeTab === 'create_hotel'
                  ? 'bg-premium-gold text-slate-950 shadow-lg shadow-premium-gold/15'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Add Hotel
            </button>

            <button
              onClick={() => setActiveTab('create_room')}
              className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 ${
                activeTab === 'create_room'
                  ? 'bg-premium-gold text-slate-950 shadow-lg shadow-premium-gold/15'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Plus className="w-4 h-4" />
              Configure Rooms
            </button>

            <button
              onClick={() => setActiveTab('manage_images')}
              className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 ${
                activeTab === 'manage_images'
                  ? 'bg-premium-gold text-slate-950 shadow-lg shadow-premium-gold/15'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              Manage Images
            </button>
          </div>
        </div>

        {/* Status indicator */}
        <div className="hidden md:block pt-6 border-t border-white/5 space-y-4">
          <div className="flex justify-between text-[10px] uppercase font-bold text-slate-500 tracking-wider">
            <span>Server Cluster</span>
            <span className="text-emerald-500 flex items-center gap-1">
              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping" />
              Online
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 max-w-6xl overflow-x-hidden">
        {/* Statistics Metric Panels */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="glass border border-white/5 rounded-2xl p-5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Bookings</span>
            <span className="text-2xl font-bold font-display text-white mt-1 block">{statsBookings}</span>
          </div>
          <div className="glass border border-white/5 rounded-2xl p-5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Confirmed Stays</span>
            <span className="text-2xl font-bold font-display text-emerald-400 mt-1 block">{statsConfirmed}</span>
          </div>
          <div className="glass border border-white/5 rounded-2xl p-5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Pending Escrow</span>
            <span className="text-2xl font-bold font-display text-amber-400 mt-1 block">{statsPending}</span>
          </div>
          <div className="glass border border-white/5 rounded-2xl p-5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Active Clients</span>
            <span className="text-2xl font-bold font-display text-premium-gold mt-1 block">{statsClients}</span>
          </div>
        </div>

        {/* Header Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-6 border-b border-white/5 gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-white">
              {activeTab === 'manage_bookings' && 'Reservations Tracker'}
              {activeTab === 'manage_clients' && 'Registered Clients'}
              {activeTab === 'create_hotel' && 'Deploy Destination Hotel'}
              {activeTab === 'create_room' && 'Configure Suite Inventory'}
              {activeTab === 'manage_images' && 'S3 Image Galleries'}
            </h1>
            <p className="text-xs text-slate-400 mt-1 font-light">
              {activeTab === 'manage_bookings' && 'Verify double-lock transactional codes, client details, and status updates.'}
              {activeTab === 'manage_clients' && 'System directory list of all client entities.'}
              {activeTab === 'create_hotel' && 'Register a new luxury hotel node into the system cluster.'}
              {activeTab === 'create_room' && 'Append individual suites to existing destination modules.'}
              {activeTab === 'manage_images' && 'Upload new S3 links or drop existing media files.'}
            </p>
          </div>
          <Sparkles className="w-6 h-6 text-premium-gold/30 animate-pulse hidden sm:block" />
        </div>

        {/* Tab Components */}
        <div className="glass-premium border border-white/5 rounded-3xl p-6 md:p-8">
          {activeTab === 'manage_bookings' && (
            /* Manage Bookings Section */
            <div className="space-y-6">
              {/* Search filter */}
              <div className="flex items-center gap-3 max-w-sm px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl">
                <Search className="w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Filter by ID, email, suite..."
                  className="bg-transparent border-none focus:outline-none text-xs text-white placeholder-slate-600 w-full"
                />
              </div>

              {isLoadingBookings ? (
                <div className="space-y-3 py-6">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-12 w-full shimmer-loader rounded-xl" />
                  ))}
                </div>
              ) : filteredBookings.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-white/5 rounded-2xl text-slate-500 text-xs font-light">
                  No reservations found.
                </div>
              ) : (
                /* Bookings Table */
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-500 font-bold uppercase tracking-wider">
                        <th className="pb-3 pr-4">Code</th>
                        <th className="pb-3 px-4">Client</th>
                        <th className="pb-3 px-4">Suite</th>
                        <th className="pb-3 px-4">Stay Range</th>
                        <th className="pb-3 px-4">Status</th>
                        <th className="pb-3 pl-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-4 pr-4 font-mono font-bold text-premium-gold">{b.bookingIdentifier}</td>
                          <td className="py-4 px-4 text-slate-300 font-medium">{b.user?.email}</td>
                          <td className="py-4 px-4 font-semibold text-white">
                            {b.room?.roomNumber} <span className="text-[10px] text-slate-500 font-light">({b.room?.type})</span>
                          </td>
                          <td className="py-4 px-4 text-slate-400 font-light">
                            {b.checkInDate} <span className="text-[10px] text-slate-600 mx-1">to</span> {b.checkOutDate}
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              b.status === 'CONFIRMED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              b.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}>
                              {b.status}
                            </span>
                          </td>
                          <td className="py-4 pl-4 text-right">
                            {b.status === 'CONFIRMED' && (
                              <button
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to cancel booking ${b.bookingIdentifier} and release the room?`)) {
                                    updateStatusMutation.mutate({ bookingId: b.id, status: 'CANCELLED' });
                                  }
                                }}
                                disabled={updateStatusMutation.isPending}
                                className="p-1.5 rounded-lg bg-red-500/15 border border-red-500/30 hover:bg-red-500 text-red-400 hover:text-white transition-all active:scale-95 inline-flex items-center justify-center"
                                title="Release Lock / Cancel booking"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'manage_clients' && (
            /* Manage Clients directory */
            <div className="space-y-6">
              {/* Search filter */}
              <div className="flex items-center gap-3 max-w-sm px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl">
                <Search className="w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder="Filter by email address..."
                  className="bg-transparent border-none focus:outline-none text-xs text-white placeholder-slate-600 w-full"
                />
              </div>

              {isLoadingUsers ? (
                <div className="space-y-3 py-6">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-12 w-full shimmer-loader rounded-xl" />
                  ))}
                </div>
              ) : filteredClients.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-white/5 rounded-2xl text-slate-500 text-xs font-light">
                  No client records found.
                </div>
              ) : (
                /* Clients table */
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-500 font-bold uppercase tracking-wider">
                        <th className="pb-3 pr-4">User ID</th>
                        <th className="pb-3 px-4">Email Address</th>
                        <th className="pb-3 px-4">System Role</th>
                        <th className="pb-3 pl-4 text-right">Registered At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredClients.map((u) => (
                        <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-4 pr-4 font-mono font-bold text-premium-gold">#{u.id}</td>
                          <td className="py-4 px-4 text-slate-200 font-medium">{u.email}</td>
                          <td className="py-4 px-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                              u.role === 'MANAGER' ? 'bg-premium-gold/15 text-premium-gold border border-premium-gold/30' :
                              u.role === 'ADMIN' ? 'bg-premium-indigo/15 text-premium-indigo border border-premium-indigo/30' :
                              'bg-slate-800 text-slate-400'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="py-4 pl-4 text-right text-slate-500 font-light">
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'create_hotel' && (
            /* Create Hotel Form */
            <form onSubmit={handleCreateHotel} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Hotel Name
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={hotelName}
                      onChange={(e) => setHotelName(e.target.value)}
                      placeholder="e.g. BookMyStay Tokyo"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-premium-gold transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={hotelLocation}
                      onChange={(e) => setHotelLocation(e.target.value)}
                      placeholder="e.g. Minato-ku, Tokyo"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-premium-gold transition-all"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Catalog Description
                </label>
                <div className="relative">
                  <AlignLeft className="absolute left-3.5 top-4 w-4 h-4 text-slate-500" />
                  <textarea
                    value={hotelDesc}
                    onChange={(e) => setHotelDesc(e.target.value)}
                    rows={4}
                    placeholder="Enter detailed destination specs..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-premium-gold transition-all"
                    required
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-white/5">
                <button
                  type="submit"
                  disabled={createHotelMutation.isPending}
                  className="px-6 py-3 bg-gradient-to-r from-premium-gold to-amber-500 hover:from-amber-400 hover:to-premium-gold text-slate-950 font-bold text-xs tracking-wider uppercase rounded-xl transition-all duration-300 disabled:opacity-50"
                >
                  {createHotelMutation.isPending ? 'Deploying...' : 'Deploy Destination'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'create_room' && (
            /* Create Room Form */
            <form onSubmit={handleCreateRoom} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Parent Destination Hotel
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 z-10" />
                    <select
                      value={selectedHotelId}
                      onChange={(e) => setSelectedHotelId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-premium-gold transition-all appearance-none cursor-pointer"
                      required
                    >
                      <option value="">Select Hotel...</option>
                      {hotels.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Suite Number / Identifier
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={roomNumber}
                      onChange={(e) => setRoomNumber(e.target.value)}
                      placeholder="e.g. 104"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-premium-gold transition-all"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Suite Classification
                  </label>
                  <div className="relative">
                    <LayoutGrid className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 z-10" />
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-premium-gold transition-all appearance-none cursor-pointer"
                      required
                    >
                      <option value="STANDARD">STANDARD</option>
                      <option value="DELUXE">DELUXE</option>
                      <option value="SUITE">SUITE</option>
                      <option value="PENTHOUSE">PENTHOUSE</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Rate per Night (USD)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="number"
                      value={roomPrice}
                      onChange={(e) => setRoomPrice(e.target.value)}
                      placeholder="e.g. 450"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-premium-gold transition-all"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5">
                <button
                  type="submit"
                  disabled={createRoomMutation.isPending}
                  className="px-6 py-3 bg-gradient-to-r from-premium-gold to-amber-500 hover:from-amber-400 hover:to-premium-gold text-slate-950 font-bold text-xs tracking-wider uppercase rounded-xl transition-all duration-300 disabled:opacity-50"
                >
                  {createRoomMutation.isPending ? 'Publishing...' : 'Publish Room'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'manage_images' && (
            /* Manage Images Gallery Form */
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Select Hotel Destination
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 z-10" />
                  <select
                    value={selectedImgHotelId}
                    onChange={(e) => setSelectedImgHotelId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-premium-gold transition-all appearance-none cursor-pointer"
                    required
                  >
                    <option value="">Select Hotel...</option>
                    {hotels.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {activeImgHotel && (
                <div className="space-y-6">
                  {/* Current Images Gallery */}
                  <div>
                    <h3 className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                      Current S3 Images ({activeImgHotel.imageUrls?.length || 0})
                    </h3>

                    {!activeImgHotel.imageUrls || activeImgHotel.imageUrls.length === 0 ? (
                      <div className="text-center py-8 border border-dashed border-white/5 rounded-2xl text-slate-500 text-xs font-light">
                        No S3 images uploaded yet for this destination.
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {activeImgHotel.imageUrls.map((url, idx) => (
                          <div key={idx} className="group relative rounded-xl overflow-hidden aspect-[4/3] border border-white/5">
                            <img
                              src={url}
                              alt="Hotel S3"
                              className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                            />
                            {/* Absolute overlay for deleting */}
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <button
                                onClick={() => handleDeleteImage(url)}
                                disabled={deleteImageMutation.isPending}
                                className="p-3 bg-red-600 hover:bg-red-500 text-white rounded-full transition-all duration-300 active:scale-90"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Upload Image Box */}
                  <form onSubmit={handleUploadImage} className="space-y-4 pt-6 border-t border-white/5">
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Upload New Image
                    </label>

                    {/* S3 Security Constraints Console Warning */}
                    <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-start gap-3 text-xs text-amber-400">
                      <ShieldAlert className="w-4 h-4 text-premium-gold flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="block font-bold text-white mb-0.5">S3 Access Guard Rules Active</span>
                        <p className="text-[11px] text-slate-400 leading-relaxed font-light">
                          Direct client-to-S3 bypass is active. Individual files are capped at <strong className="text-premium-gold font-bold">50MB</strong>. To limit storage consumption, each manager is allowed a maximum of <strong className="text-premium-gold font-bold">5 image uploads per day</strong>.
                        </p>
                      </div>
                    </div>

                    <div className="relative border-2 border-dashed border-slate-800 hover:border-premium-gold/30 rounded-2xl p-6 flex flex-col items-center justify-center transition-all bg-slate-950/40">
                      <UploadCloud className="w-8 h-8 text-premium-gold mb-2" />
                      <input
                        type="file"
                        id="hotel-image-input"
                        onChange={(e) => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                        accept="image/*"
                        className="opacity-0 absolute inset-0 cursor-pointer"
                        required
                      />
                      <span className="text-xs text-slate-300 font-semibold mb-1">
                        {selectedFile ? selectedFile.name : 'Click or Drag images to select'}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Supports PNG, JPG, JPEG (Max 50MB)
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={uploadImageMutation.isPending || !selectedFile}
                      className="px-6 py-3 bg-gradient-to-r from-premium-gold to-amber-500 hover:from-amber-400 hover:to-premium-gold text-slate-950 font-bold text-xs tracking-wider uppercase rounded-xl transition-all duration-300 disabled:opacity-50"
                    >
                      {uploadImageMutation.isPending ? 'Uploading to S3...' : 'Upload Image'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
