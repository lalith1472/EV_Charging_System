import React from 'react';
import { motion } from 'framer-motion';

const ReservationCard = ({ reservation, onCancel }) => {
  const isCancelable = reservation.status === 'Active';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
    >
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h3 className="text-lg font-bold text-surface-900">{reservation.station_name}</h3>
          <span className={`text-xs px-3 py-1 rounded-full font-bold tracking-wide uppercase ${
            reservation.status === 'Active' ? 'bg-accent-50 text-accent-600 border border-accent-200' :
            reservation.status === 'Completed' ? 'bg-brand-50 text-brand-600 border border-brand-200' :
            'bg-surface-100 text-surface-600 border border-surface-200'
          }`}>
            {reservation.status}
          </span>
        </div>
        <p className="text-sm text-surface-500 mb-1">Port Type: <span className="text-surface-900 font-semibold">{reservation.port_type}</span></p>
        <p className="text-sm text-surface-500">Time: <span className="text-surface-900 font-semibold">{new Date(reservation.start_time).toLocaleString()} - {new Date(reservation.end_time).toLocaleString()}</span></p>
      </div>

      {isCancelable && (
        <button
          onClick={() => onCancel && onCancel(reservation.reservation_id)}
          className="px-6 py-2 rounded-xl bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white transition-all duration-300 font-semibold shadow-sm"
        >
          Cancel Booking
        </button>
      )}
    </motion.div>
  );
};

export default ReservationCard;
