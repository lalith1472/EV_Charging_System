import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ChargingPortCard from '../components/ChargingPortCard';

const StationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [station, setStation] = useState(null);
  const [ports, setPorts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [stationRes, portsRes, reviewsRes] = await Promise.all([
          fetch(`http://localhost:5001/api/stations/${id}`),
          fetch(`http://localhost:5001/api/stations/${id}/ports`),
          fetch(`http://localhost:5001/api/stations/${id}/reviews`)
        ]);

        if (stationRes.ok) setStation(await stationRes.json());
        if (portsRes.ok) setPorts(await portsRes.json());
        if (reviewsRes.ok) setReviews(await reviewsRes.json());
      } catch (error) {
        console.error('Error fetching station details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const handleBook = (port) => {
    // Navigate to booking page, passing port and station data
    navigate(`/book/${port.port_id || port.PORT_ID}`, { 
      state: { port, station } 
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!station) return <div className="text-surface-900 text-center mt-20 text-xl font-semibold">Station not found</div>;

  const isAvailable = station.status === 'active' || station.IS_ACTIVE === 1;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="max-w-6xl mx-auto pb-20 mt-8"
    >
      <button 
        onClick={() => navigate('/stations')}
        className="mb-8 text-surface-500 hover:text-brand-600 transition-colors font-semibold flex items-center gap-2"
      >
        ← Back to Map
      </button>

      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden glass-panel p-8 md:p-12 mb-12">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <h1 className="text-4xl md:text-5xl font-extrabold text-surface-900 tracking-tight">{station.name || station.NAME}</h1>
              <span className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wide ${isAvailable ? 'bg-brand-50 text-brand-600 border border-brand-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                {isAvailable ? 'Active' : 'Offline'}
              </span>
            </div>
            <p className="text-xl text-surface-500 font-medium">{station.location_address || station.LOCATION_ADDRESS}</p>
            <p className="text-surface-400 mt-2 font-medium">{station.city} • Operator: <span className="text-surface-700">{station.operator}</span></p>
          </div>
        </div>
      </div>

      {/* Ports Grid */}
      <h2 className="text-2xl font-bold text-surface-900 mb-6 flex items-center gap-3">
        Available Charging Ports
        <span className="bg-surface-100 text-surface-700 text-sm py-1 px-3 rounded-full">{ports.length}</span>
      </h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
        {ports.length > 0 ? (
          ports.map((port, idx) => (
            <motion.div 
              key={port.port_id || port.PORT_ID}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
            >
              <ChargingPortCard port={port} onBook={handleBook} />
            </motion.div>
          ))
        ) : (
          <p className="text-surface-500 col-span-full py-8 text-center bg-surface-50 rounded-2xl border border-surface-200 font-medium tracking-wide">No charging ports available at this station.</p>
        )}
      </div>

      {/* Reviews Section */}
      <h2 className="text-2xl font-bold text-surface-900 mb-6">User Reviews</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reviews.length > 0 ? (
          reviews.map(review => (
            <div key={review.review_id} className="glass-panel p-6">
              <div className="flex justify-between items-center mb-4">
                <span className="font-bold text-surface-900">{review.user_name}</span>
                <span className="text-yellow-500 font-bold flex items-center gap-1">
                  ★ {review.rating}/5
                </span>
              </div>
              <p className="text-surface-600 leading-relaxed">{review.comments || 'No comment provided.'}</p>
              <p className="text-xs text-surface-400 mt-4 font-semibold uppercase tracking-wider">{new Date(review.review_date).toLocaleDateString()}</p>
            </div>
          ))
        ) : (
          <p className="text-surface-500 py-4 font-medium tracking-wide">No reviews yet.</p>
        )}
      </div>

    </motion.div>
  );
};

export default StationDetails;
