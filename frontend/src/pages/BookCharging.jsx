import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ChargingAnimation from '../components/ChargingAnimation';
import ChargingEstimator from '../components/ChargingEstimator';

const BookCharging = () => {
  const { portId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { port, station } = location.state || {};

  const [duration, setDuration] = useState(60); // minutes
  const [loading, setLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [reservation, setReservation] = useState(null);

  const [chargingActive, setChargingActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [chargingConfig, setChargingConfig] = useState(null);
  const [currentSessionId, setCurrentSessionId] = useState(null);

  // Fallback for user_id (In a real app, get from Context/LocalStorage)
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { id: 2 }; 

  const handleBook = async () => {
    setLoading(true);
    try {
      // Calculate times
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + duration * 60000);
      
      const res = await fetch('http://localhost:5001/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: user.id,
          port_id: port.port_id || port.PORT_ID,
          vehicle_id: chargingConfig?.vehicle?.vehicle_id,
          start_time: startTime.toISOString().slice(0, 19).replace('T', ' '),
          end_time: endTime.toISOString().slice(0, 19).replace('T', ' ')
        })
      });
      
      if (res.ok) {
        setBookingSuccess(true);
        const data = await res.json();
        // Use the actual reservation ID from the database
        setReservation({ id: data.reservation_id, ...port });
      } else {
        const err = await res.json();
        alert(`Booking Failed: ${err.error}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startSimulator = async () => {
    setChargingActive(true);
    
    // Call Start Session API
    try {
      const res = await fetch('http://localhost:5001/api/sessions/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reservation_id: reservation.id,
          user_id: user.id,
          port_id: port.port_id || port.PORT_ID,
          vehicle_id: chargingConfig?.vehicle?.vehicle_id
        })
      });
      
      if (res.ok) {
        // Just redirect to Dashboard so it can monitor it live
        navigate('/dashboard');
      } else {
        const err = await res.json();
        alert(`Failed to start session: ${err.error}`);
        setChargingActive(false);
      }
    } catch(err) {
      console.error(err);
      setChargingActive(false);
    }
  };

  if (!port) {
    return <div className="text-surface-900 text-center mt-20 font-medium">No port selected for booking.</div>;
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto my-12"
    >
      <div className="glass-panel p-8 md:p-12 shadow-2xl relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-accent-400/10 blur-[100px] rounded-full point-events-none"></div>
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-brand-500/10 blur-[100px] rounded-full point-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row gap-12">
          {/* Left Side: Booking Details */}
          <div className="flex-1 space-y-8">
            <div>
              <h1 className="text-3xl font-extrabold text-surface-900 mb-2">Book Charging Session</h1>
              <p className="text-surface-600">Station: <span className="text-surface-900 font-bold">{station?.name || station?.NAME}</span></p>
              <p className="text-surface-600">Port Type: <span className="text-brand-600 font-bold">{port?.port_type || port?.PORT_TYPE}</span> - {port?.kw_power || port?.KW_POWER}kW Max</p>
              
              <ChargingEstimator selectedPort={port} onSelectionChange={setChargingConfig} />
            </div>

            {!bookingSuccess ? (
              <div className="bg-surface-50 p-6 rounded-2xl border border-surface-200">
                <label className="block text-surface-700 font-semibold mb-3">Duration (Minutes)</label>
                <input 
                  type="range" 
                  min="15" max="240" step="15"
                  value={duration} 
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full h-2 bg-surface-200 rounded-lg appearance-none cursor-pointer mb-4 accent-brand-500"
                />
                <div className="flex justify-between text-surface-500 font-medium mb-6">
                  <span>15m</span>
                  <span className="text-brand-600 text-xl font-bold bg-brand-50 px-4 py-1 rounded-full border border-brand-200">{duration} min</span>
                  <span>4h</span>
                </div>
                
                <div className="bg-white p-4 rounded-xl mb-6 shadow-sm border border-surface-100">
                  <div className="flex justify-between mb-2">
                    <span className="text-surface-500">Estimated Cost:</span>
                    <span className="text-brand-600 font-bold">~₹{chargingConfig ? Math.round(((duration/60) * chargingConfig.powerKw) * 18) : ((duration/60) * (port?.kw_power || 22) * 18).toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-surface-500">Estimated Energy:</span>
                    <span className="text-surface-900 font-bold">~{chargingConfig ? ((duration/60) * chargingConfig.powerKw).toFixed(1) : ((duration/60) * (port?.kw_power || 22)).toFixed(1)} kWh</span>
                  </div>
                </div>

                <button 
                  onClick={handleBook}
                  disabled={loading}
                  className="btn-primary w-full py-4"
                >
                  {loading ? 'Confirming...' : 'Confirm Booking'}
                </button>
              </div>
            ) : (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-brand-50 p-6 rounded-2xl border border-brand-200 text-center space-y-4 shadow-sm"
              >
                <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <h3 className="text-2xl font-bold text-brand-600">Booking Confirmed!</h3>
                <p className="text-surface-600 mb-6">Please proceed to the station. You can start the simulator when ready.</p>
                <button 
                  onClick={startSimulator}
                  disabled={chargingActive}
                  className={`w-full py-3 rounded-xl font-bold transition-all ${chargingActive ? 'bg-surface-200 text-surface-500 cursor-not-allowed' : 'btn-primary shadow-lg'}`}
                >
                  {chargingActive ? 'Charging in Progress...' : 'Start Charging Simulator'}
                </button>
              </motion.div>
            )}
          </div>

          {/* Right Side: Visuals */}
          <div className="flex-1 flex items-center justify-center bg-surface-50 rounded-3xl p-6 border border-surface-200 shadow-inner">
            {bookingSuccess ? (
              <ChargingAnimation isCharging={chargingActive} percentage={progress} />
            ) : (
              <div className="text-center">
                <div className="w-32 h-48 border-4 border-surface-200 rounded-2xl mx-auto flex items-center justify-center relative overflow-hidden bg-white shadow-sm">
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-8 h-2 bg-surface-300 rounded-full"></div>
                  <svg className="w-16 h-16 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
                <p className="text-surface-400 mt-6 font-semibold uppercase tracking-widest text-sm">Ready to charge</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BookCharging;
