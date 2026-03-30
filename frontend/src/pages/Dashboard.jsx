import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Zap, Clock, BatteryCharging, ChevronRight, CheckCircle2, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [stations, setStations] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStation, setSelectedStation] = useState(null);
  const [bookingStatus, setBookingStatus] = useState(null);
  const [activeSessions, setActiveSessions] = useState([]);
  const [now, setNow] = useState(new Date());
  
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchStations();
    fetchReservations();
    fetchFavorites();
    fetchActiveSessions();

    // Constant heartbeat for real-time physics calculation
    const timer = setInterval(() => {
      setNow(new Date());
      fetchActiveSessions(); // Poll every 10 seconds for updates
    }, 10000);

    return () => clearInterval(timer);
  }, [navigate]);

  const fetchActiveSessions = async () => {
    if (!user) return;
    try {
      // Phase 7: Fetch from the new charging API that tracks the real active_charging_sessions table
      const res = await axios.get(`http://localhost:5001/api/charging/active/${user.id}`);
      setActiveSessions(res.data);
    } catch(err) {
      console.error('Failed to fetch active sessions', err);
    }
  };

  const fetchStations = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/stations');
      setStations(res.data);
    } catch (err) {
      console.error('Failed to fetch stations', err);
    } finally {
      if (reservations !== null) setLoading(false);
    }
  };

  const fetchReservations = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`http://localhost:5001/api/reservations/user/${user.id}`);
      setReservations(res.data);
    } catch (err) {
      console.error('Failed to fetch reservations', err);
    }
  };

  const fetchFavorites = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`http://localhost:5001/api/favorites/${user.id}`);
      setFavorites(res.data);
    } catch (err) {
      console.error('Failed to fetch favorites', err);
    }
  };

  const toggleFavorite = async (e, stationId) => {
    e.stopPropagation();
    try {
      const existingFav = favorites.find(f => f.station_id === stationId);
      if (existingFav) {
        await axios.delete(`http://localhost:5001/api/favorites/${existingFav.favorite_id}`);
        setBookingStatus({ success: true, message: 'Removed from favorites' });
      } else {
        await axios.post('http://localhost:5001/api/favorites', { user_id: user.id, station_id: stationId });
        setBookingStatus({ success: true, message: 'Added to favorites' });
      }
      fetchFavorites();
      setTimeout(() => setBookingStatus(null), 2000);
    } catch (err) {
      console.error('Failed to toggle favorite', err);
    }
  };

  const handleBookPort = (port) => {
    navigate(`/book/${port.PORT_ID || port.port_id}`, { state: { port, station: selectedStation } });
  };

  const handleCancelReservation = async (reservationId) => {
    try {
      await axios.delete(`http://localhost:5001/api/reservations/${reservationId}`);
      setBookingStatus({ success: true, message: 'Reservation cancelled!' });
      fetchStations();
      fetchReservations();
      setTimeout(() => setBookingStatus(null), 3000);
    } catch (err) {
      setBookingStatus({ success: false, message: 'Failed to cancel reservation' });
      setTimeout(() => setBookingStatus(null), 3000);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold mb-2 text-surface-900 tracking-tight">Charging Dashboard</h1>
          <p className="text-surface-600 text-lg">Find stations, book ports, and manage sessions</p>
        </div>
      </div>

      {/* Notifications */}
      <AnimatePresence>
        {bookingStatus && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-24 right-6 z-50 p-4 rounded-xl shadow-2xl border flex items-center gap-3 ${
              bookingStatus.success ? 'bg-brand-50 border-brand-200 text-brand-600' : 'bg-red-50 border-red-200 text-red-600'
            }`}
          >
            {bookingStatus.success ? <CheckCircle2 className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
            <span className="font-bold">{bookingStatus.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Charging Monitor Dashboard */}
      {activeSessions.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-brand-600 flex items-center gap-2">
            <Zap className="w-6 h-6 animate-pulse" /> Live Charging Monitor
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeSessions.map(session => {
              const startTime = new Date(session.start_time);
              const elapsedMinutes = (now - startTime) / 1000 / 60;
              
              const powerKw = session.kw_power || 22;
              
              // Phase 7: Rely on Backend Simulation Loop instead of mathematical time warp
              const currentPercentage = session.battery_current_percent.toFixed(1);
              const energyAddedKwh = session.energy_delivered_kwh;
              const costSoFar = (energyAddedKwh * 18).toFixed(2);

              return (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={session.session_id} 
                  className="glass-panel p-6 border-2 border-brand-500 bg-brand-50/10 shadow-lg shadow-brand-500/20 relative overflow-hidden flex flex-col justify-between"
                >
                  {/* Live Progress Background Fill */}
                  <div 
                    className="absolute bottom-0 left-0 w-full bg-brand-500/10 transition-all duration-1000 ease-linear rounded-b-xl"
                    style={{ height: `${currentPercentage}%` }}
                  ></div>
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-brand-100 text-brand-600 rounded-xl shadow-sm">
                        <BatteryCharging className="w-6 h-6 animate-pulse" />
                      </div>
                      <span className="px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider bg-brand-500 text-white shadow-sm flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-white animate-ping mr-1"></span> Live
                      </span>
                    </div>
                    
                    <h3 className="font-extrabold text-xl text-surface-900 mb-1">{session.vehicle_model || 'Your EV'}</h3>
                    <p className="text-surface-600 text-sm font-medium mb-6 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {session.station_name} • {session.port_type} ({powerKw}kW)
                    </p>
                    
                    <div className="flex items-end justify-between mb-2">
                      <div className="text-4xl font-black text-brand-600 tracking-tighter">
                        {currentPercentage}%
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-surface-900">₹{costSoFar}</div>
                        <div className="text-xs text-surface-500 uppercase font-semibold">Current Cost</div>
                      </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="w-full h-3 bg-surface-200 rounded-full overflow-hidden mb-6 shadow-inner">
                      <div 
                        className="h-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-1000"
                        style={{ width: `${currentPercentage}%` }}
                      ></div>
                    </div>
                    
                    <div className="flex justify-between items-center mt-auto pt-4 border-t border-brand-500/20">
                      <div className="text-xs font-bold text-surface-500">
                        Started: {startTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </div>
                      <button 
                        onClick={async () => {
                          const res = await fetch('http://localhost:5001/api/sessions/stop', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              session_id: session.session_id,
                              energy_used_kwh: energyAddedKwh.toFixed(2),
                              duration_minutes: Math.round(elapsedMinutes),
                              cost: costSoFar
                            })
                          });
                          if(res.ok) {
                            fetchActiveSessions();
                            fetchReservations();
                            navigate('/charging-history');
                          }
                        }}
                        className="text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 px-4 py-2 rounded-lg transition-colors shadow-sm"
                      >
                        Stop Charging
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Bookings Section */}
      {reservations.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-surface-900 flex items-center gap-2">
            <Activity className="w-6 h-6 text-brand-500" /> My Recent Sessions
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reservations.map(res => {
              const isActive = res.STATUS === 'Active';
              return (
                <div key={res.RESERVATION_ID || Math.random()} className={`glass-panel p-6 border ${
                  isActive ? 'border-brand-500/30 bg-brand-50/50' : 'border-surface-200 bg-surface-50'
                }`}>
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-2 rounded-xl shadow-sm ${isActive ? 'bg-white text-brand-500' : 'bg-white text-surface-500'}`}>
                      <BatteryCharging className="w-6 h-6" />
                    </div>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${
                      isActive ? 'bg-brand-100 text-brand-700' : 'bg-surface-200 text-surface-600'
                    }`}>
                      {res.STATUS || 'Active'}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-surface-900 mb-1">{res.STATION_NAME || 'EV Station'}</h3>
                  <p className="text-surface-500 text-sm mb-4">Port: {res.PORT_TYPE || 'Standard'} • {new Date(res.START_TIME).toLocaleDateString()}</p>
                  
                  <div className="flex items-center justify-between gap-2 mt-4 pt-4 border-t border-surface-200/50">
                    <div className="flex items-center gap-2 text-surface-600 text-sm font-medium">
                      <Clock className="w-4 h-4" />
                      <span>{new Date(res.START_TIME).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    {isActive && (
                      <button 
                        onClick={() => handleCancelReservation(res.RESERVATION_ID)}
                        className="text-xs font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors border border-red-200"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <h2 className="text-2xl font-bold mb-6 text-surface-900 flex items-center gap-2">
        <MapPin className="w-6 h-6 text-accent-500" /> Available Stations
      </h2>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Stations List */}
        <div className="lg:col-span-1 space-y-4">
          {stations.map(station => (
            <motion.div 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              key={station.STATION_ID}
              onClick={() => setSelectedStation(station)}
              className={`glass-panel p-6 cursor-pointer transition-all duration-300 ${
                selectedStation?.STATION_ID === station.STATION_ID 
                  ? 'border-accent-400 ring-2 ring-accent-400/20 bg-accent-50/30 shadow-md' 
                  : 'hover:border-surface-300'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex gap-2">
                  <div className="p-3 bg-surface-100 rounded-xl text-surface-700">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <button 
                    onClick={(e) => toggleFavorite(e, station.STATION_ID)}
                    className={`p-3 rounded-xl transition-all ${
                      favorites.some(f => f.station_id === station.STATION_ID)
                        ? 'bg-red-50 text-red-500'
                        : 'bg-surface-100 text-surface-400 hover:text-red-400'
                    }`}
                  >
                    <svg className="w-5 h-5" fill={favorites.some(f => f.station_id === station.STATION_ID) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                    </svg>
                  </button>
                </div>
                <div className="text-xs font-bold px-3 py-1.5 bg-surface-100 text-surface-700 rounded-full">
                  {station.PORTS.filter(p => (p.STATUS || p.status || '').toLowerCase() === 'available').length} Available
                </div>
              </div>
              <h3 className="text-xl font-bold text-surface-900 mb-1">{station.NAME}</h3>
              <p className="text-sm text-surface-500 line-clamp-1">{station.LOCATION_ADDRESS}</p>
            </motion.div>
          ))}
        </div>

        {/* Station Details & Ports */}
        <div className="lg:col-span-2">
          {selectedStation ? (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-panel p-8"
            >
              <div className="flex flex-col sm:flex-row items-start justify-between border-b border-surface-200 pb-6 mb-8 gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold text-surface-900 mb-2">{selectedStation.NAME}</h2>
                  <div className="flex items-center gap-2 text-surface-600 font-medium text-sm">
                    <MapPin className="w-4 h-4" />
                    <span>{selectedStation.LOCATION_ADDRESS}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-brand-50 border border-brand-200 text-brand-600 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm whitespace-nowrap">
                  <Zap className="w-4 h-4" />
                  Fast Charging
                </div>
              </div>

              <h3 className="text-xl font-bold text-surface-900 mb-6">Select a Port</h3>
              <div className="grid sm:grid-cols-2 gap-6">
                {selectedStation.PORTS.map(port => {
                  const statusVal = port.STATUS || port.status || '';
                  const isAvailable = statusVal.toLowerCase() === 'available';
                  
                  return (
                    <div 
                      key={port.PORT_ID}
                      className={`relative overflow-hidden rounded-3xl border p-6 transition-all shadow-sm ${
                        isAvailable 
                          ? 'border-surface-200 bg-white hover:border-brand-300 hover:shadow-md' 
                          : 'border-surface-200 bg-surface-100 opacity-75 grayscale-[0.2]'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-8">
                        <div>
                          <div className={`text-xs font-extrabold uppercase tracking-wider mb-2 ${isAvailable ? 'text-brand-500' : 'text-surface-500'}`}>
                            {port.STATUS}
                          </div>
                          <h4 className="text-xl font-bold text-surface-900">{port.PORT_TYPE}</h4>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-black text-surface-900">{port.KW_POWER}</div>
                          <div className="text-xs font-bold text-surface-500 uppercase">kW Max</div>
                        </div>
                      </div>

                      {isAvailable ? (
                        <button 
                          onClick={() => handleBookPort(port)}
                          className="w-full py-3.5 bg-brand-500 text-white rounded-xl font-bold hover:bg-brand-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-brand-500/30"
                        >
                          Reserve Now <ChevronRight className="w-5 h-5" />
                        </button>
                      ) : (
                        <button disabled className="w-full py-3.5 bg-surface-200 text-surface-500 rounded-xl font-bold cursor-not-allowed flex items-center justify-center gap-2">
                          <Clock className="w-5 h-5" /> Currently Occupied
                        </button>
                      )}
                    </div>
                  );
                })}
                {selectedStation.PORTS.length === 0 && (
                  <div className="col-span-2 text-center py-12 text-surface-500 border-2 border-dashed border-surface-200 rounded-3xl">
                    <BatteryCharging className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="font-medium">No ports available at this station.</p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="glass-panel h-full min-h-[500px] flex flex-col items-center justify-center text-surface-400 border-2 border-dashed border-surface-200 bg-surface-50/50">
              <MapPin className="w-20 h-20 mb-6 opacity-20" />
              <p className="text-lg font-medium text-surface-500">Select a station to view details and book ports</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
