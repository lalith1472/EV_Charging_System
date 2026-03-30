import React from 'react';
import { motion } from 'framer-motion';

const ChargingPortCard = ({ port, onBook }) => {
  const statusVal = port.STATUS || port.status || 'available';
  const isAvailable = statusVal.toLowerCase() === 'available';
  const isBusy = statusVal.toLowerCase() === 'busy';
  const isOffline = statusVal.toLowerCase() === 'offline';
  
  let badgeColor = 'bg-brand-100 text-brand-700'; // available
  if (isBusy) badgeColor = 'bg-yellow-100 text-yellow-700';
  if (isOffline) badgeColor = 'bg-red-100 text-red-700';

  let cardStyle = 'bg-white border-brand-200 hover:shadow-lg hover:border-brand-300'; // available
  if (isBusy) cardStyle = 'bg-yellow-50/30 border-yellow-200 opacity-90';
  if (isOffline) cardStyle = 'bg-surface-100 border-surface-200 opacity-75 grayscale-[0.2]';

  return (
    <motion.div
      whileHover={{ scale: isAvailable ? 1.02 : 1 }}
      className={`relative overflow-hidden p-6 rounded-2xl border transition-all duration-300 ${cardStyle}`}
    >
      {isAvailable && (
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-brand-50 rounded-full blur-2xl"></div>
      )}

      <div className="flex justify-between items-center mb-3 relative z-10">
        <h4 className="text-lg font-bold text-surface-900">{port.PORT_TYPE || port.port_type}</h4>
        <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wide ${badgeColor}`}>
          {statusVal}
        </span>
      </div>

      <div className="mb-5 relative z-10">
        <div className="flex items-end gap-1">
          <span className="text-4xl font-extrabold text-surface-900 tracking-tight">
            {port.KW_POWER || port.kw_power}
          </span>
          <span className="text-surface-500 pb-1 font-semibold">kW</span>
        </div>
        <p className="text-xs text-surface-400 mt-1 uppercase max-w-[150px] tracking-wider font-semibold">Max Output Capacity</p>
      </div>

      <button
        onClick={() => onBook && onBook(port)}
        disabled={!isAvailable}
        className={`w-full py-3 rounded-xl font-bold transition-all duration-300 z-10 relative overflow-hidden ${isAvailable ? 'btn-primary' : 'bg-surface-200 text-surface-500 cursor-not-allowed hidden'}`}
      >
        {isAvailable ? 'Book Port' : 'Unavailable'}
      </button>
    </motion.div>
  );
};

export default ChargingPortCard;
