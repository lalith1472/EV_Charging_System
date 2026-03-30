import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import MapView from '../components/MapView';
import StationCard from '../components/StationCard';
import { useNavigate } from 'react-router-dom';

const Stations = () => {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });
        },
        (error) => console.error('Error getting location:', error)
      );
    }
  }, []);

  // Haversine formula to calculate distance in km
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const displayStations = React.useMemo(() => {
    let stationsWithDist = [...stations];
    if (userLocation) {
      stationsWithDist = stationsWithDist.map(st => {
        const lat = st.latitude || st.LATITUDE;
        const lon = st.longitude || st.LONGITUDE;
        if (lat && lon) {
          st.distance = calculateDistance(userLocation.lat, userLocation.lon, parseFloat(lat), parseFloat(lon));
        }
        return st;
      });
      stationsWithDist.sort((a, b) => {
        if (a.distance && b.distance) return a.distance - b.distance;
        return 0;
      });
    }
    return stationsWithDist;
  }, [stations, userLocation]);

  useEffect(() => {
      // Fetch stations from backend
    fetch('http://localhost:5001/api/stations')
      .then(res => res.json())
      .then(data => {
        setStations(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching stations:', err);
        setLoading(false);
      });
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="min-h-screen pb-12"
    >
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 mt-4 gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-surface-900 tracking-tight mb-2">
            Charging Map
          </h1>
          <p className="text-surface-500 text-lg">Find and route to your nearest EV charging station.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-200px)] min-h-[600px]">
        {/* Map Column */}
        <div className="lg:col-span-2 h-full rounded-3xl overflow-hidden shadow-2xl relative">
          {loading ? (
            <div className="w-full h-full flex items-center justify-center bg-surface-50 border border-surface-200 rounded-2xl">
              <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <MapView stations={stations} />
          )}
        </div>

        {/* List Column */}
        <div className="glass-panel p-6 h-full overflow-y-auto custom-scrollbar">
          <h2 className="text-xl font-bold text-surface-900 mb-6 sticky top-0 bg-white/90 py-2 backdrop-blur-md z-10 border-b border-surface-100">
            Available Stations ({stations.length})
          </h2>
          
          <div className="space-y-4">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <div key={i} className="h-32 bg-surface-100 animate-pulse rounded-2xl"></div>
              ))
            ) : displayStations.length === 0 ? (
              <p className="text-surface-400 text-center py-8 font-medium">No stations found.</p>
            ) : (
              displayStations.map((station, index) => (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={station.STATION_ID || station.station_id}
                >
                  <StationCard 
                    station={station} 
                    onClick={() => navigate(`/stations/${station.STATION_ID || station.station_id}`)} 
                  />
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Stations;
