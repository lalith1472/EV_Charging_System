import React from 'react';
import { motion } from 'framer-motion';

const StationCard = ({ station, onClick }) => {
  const isAvailable = (station.status || '').toLowerCase() === 'active' || station.IS_ACTIVE === 1 || station.IS_ACTIVE === '1' || station.is_active === 1 || (station.status || '').toLowerCase() === 'available';
  const availablePortsCount = station.PORTS?.filter(p => (p.STATUS || p.status || '').toLowerCase() === 'available').length || 0;

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="cursor-pointer glass-panel p-6"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-surface-900 mb-1">{station.NAME || station.station_name || station.name}</h3>
          <p className="text-sm text-surface-500">{station.LOCATION_ADDRESS || station.location_address}</p>
        </div>
        <div className="flex gap-2">
          {station.distance !== undefined && (
            <div className="px-3 py-1 text-xs font-bold rounded-full bg-surface-100 text-surface-600 border border-surface-200">
              {station.distance.toFixed(1)} km
            </div>
          )}
          <div className={`px-3 py-1 text-xs font-bold rounded-full ${isAvailable ? 'bg-brand-50 text-brand-600 border border-brand-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
            {isAvailable ? 'Active' : 'Offline'}
          </div>
        </div>
      </div>
      
      <div className="flex items-center space-x-6 mt-6">
        <div className="flex flex-col">
          <span className="text-surface-400 text-xs uppercase tracking-wider font-semibold">City</span>
          <span className="text-surface-700 font-medium">{station.city || 'Unknown'}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-surface-400 text-xs uppercase tracking-wider font-semibold">Available</span>
          <span className="text-brand-600 font-bold">{availablePortsCount} / {station.total_ports || station.PORTS?.length || 0}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default StationCard;
