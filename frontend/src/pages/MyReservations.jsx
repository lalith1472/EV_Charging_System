import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import ReservationCard from '../components/ReservationCard';

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fallback for user id
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { id: 2 };

  const fetchReservations = () => {
    setLoading(true);
    fetch(`http://localhost:5001/api/reservations/user/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setReservations(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching reservations:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleCancel = async (id) => {
    if(!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      const res = await fetch(`http://localhost:5001/api/reservations/${id}`, {
        method: 'DELETE'
      });
      if(res.ok) {
        alert('Reservation Cancelled');
        fetchReservations(); // Refresh
      } else {
        const err = await res.json();
        alert(`Cancel failed: ${err.error}`);
      }
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto py-12 px-4"
    >
      <div className="flex flex-col md:flex-row justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-surface-900 mb-2">My Reservations</h1>
          <p className="text-surface-500">Manage your active and past charging bookings.</p>
        </div>
        <button 
          onClick={fetchReservations}
          className="mt-4 md:mt-0 btn-secondary"
        >
          Refresh List
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-surface-100 animate-pulse rounded-2xl border border-surface-200"></div>
          ))}
        </div>
      ) : reservations.length === 0 ? (
        <div className="glass-panel p-12 text-center">
          <div className="w-20 h-20 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h3 className="text-2xl font-bold text-surface-900 mb-2">No Reservations Found</h3>
          <p className="text-surface-500 mb-6">You don't have any bookings yet. Head over to the map to book a slot.</p>
          <a href="/stations" className="inline-block btn-primary">
            Find Stations
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {reservations.map((res, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={res.reservation_id}
            >
              <ReservationCard reservation={res} onCancel={handleCancel} />
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default MyReservations;
