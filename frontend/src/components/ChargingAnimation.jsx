import React from 'react';
import { motion } from 'framer-motion';

const ChargingAnimation = ({ isCharging, percentage = 65 }) => {
  return (
    <div className="relative w-full max-w-sm mx-auto p-8 rounded-3xl glass-panel flex flex-col items-center justify-center overflow-hidden">
      {/* Dynamic background glow */}
      {isCharging && (
        <motion.div
          className="absolute inset-0 bg-brand-500/10 blur-3xl rounded-full"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <div className="relative w-32 h-64 border-4 border-surface-200 rounded-3xl p-1 z-10 flex flex-col justify-end bg-white shadow-inner">
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-10 h-3 bg-surface-300 rounded-t-lg"></div>
        {/* Fill level */}
        <motion.div
          className="w-full bg-gradient-to-t from-brand-500 to-brand-400 rounded-2xl relative overflow-hidden shadow-sm"
          initial={{ height: 0 }}
          animate={{ height: `${percentage}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        >
          {/* Liquid flow effect */}
          {isCharging && (
            <motion.div
              className="absolute inset-0 bg-white/20"
              animate={{
                y: ["100%", "-100%"],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          )}
        </motion.div>
      </div>

      <div className="mt-6 z-10 text-center">
        <h3 className="text-4xl font-extrabold text-surface-900 tracking-tight">
          {percentage}%
        </h3>
        <p className="text-surface-500 text-sm mt-1 uppercase tracking-widest font-semibold">{isCharging ? 'Charging Active' : 'Idle'}</p>
      </div>
    </div>
  );
};

export default ChargingAnimation;
