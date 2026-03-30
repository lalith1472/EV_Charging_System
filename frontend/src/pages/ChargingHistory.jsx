import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Receipt, MapPin, Zap, Clock, CreditCard } from 'lucide-react';

const ChargingHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Fallback for user id
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { id: 2 };

  useEffect(() => {
    // We didn't build a specific history endpoint, but we can use the reservations endpoint and filter completed ones
    fetch(`http://localhost:5001/api/reservations/user/${user.id}`)
      .then(res => res.json())
      .then(data => {
        const pastSessions = data.filter(r => r.status === 'Completed' || r.status === 'Cancelled');
        setHistory(pastSessions);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching history:', err);
        setLoading(false);
      });
  }, []);

  const calculateDetails = (start, end) => {
    if (!start || !end) return { duration: 'N/A', cost: '0.00', energy: '0.0' };
    const startTime = new Date(start);
    const endTime = new Date(end);
    const diffMs = endTime - startTime;
    if (diffMs <= 0) return { duration: '0 mins', cost: '0.00', energy: '0.0' };
    
    const hours = diffMs / (1000 * 60 * 60);
    const mins = Math.round(hours * 60);
    
    // Dummy charging rate assumption: 50kW average power, ₹18 per kWh
    const energy = Math.max((50 * hours), 0).toFixed(2);
    const cost = Math.max((energy * 18), 0).toFixed(2);
    
    return {
      duration: `${mins} mins`,
      energy: `${energy} kWh`,
      cost: `₹${cost}`
    };
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto py-12 px-4 min-h-[70vh]"
    >
      <h1 className="text-4xl font-extrabold text-surface-900 mb-2">Charging History</h1>
      <p className="text-surface-500 mb-10">Review your past charging sessions and costs.</p>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-surface-100 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="glass-panel p-12 text-center">
          <p className="text-surface-500 text-lg">You have no past charging sessions.</p>
        </div>
      ) : (
        <div className="glass-panel overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-50 border-b border-surface-200 text-surface-600">
                <th className="p-5 font-semibold">Station</th>
                <th className="p-5 font-semibold hidden md:table-cell">Date</th>
                <th className="p-5 font-semibold">Status</th>
                <th className="p-5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map((session, i) => (
                <motion.tr 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={session.reservation_id} 
                  className="border-b border-surface-100 hover:bg-surface-50 transition-colors"
                >
                  <td className="p-5 font-medium text-surface-900">{session.station_name}</td>
                  <td className="p-5 text-surface-500 hidden md:table-cell">{new Date(session.start_time).toLocaleDateString()}</td>
                  <td className="p-5">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${session.status === 'Completed' ? 'bg-brand-50 text-brand-600 border border-brand-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                      {session.status}
                    </span>
                  </td>
                  <td className="p-5 text-right">
                    <button 
                      onClick={() => setSelectedReceipt(session)}
                      className="text-brand-600 hover:text-brand-500 font-semibold text-sm transition-colors flex items-center justify-end gap-1 ml-auto"
                    >
                      <Receipt className="w-4 h-4" /> View Receipt
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Receipt Modal */}
      <AnimatePresence>
        {selectedReceipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReceipt(null)}
              className="absolute inset-0 bg-surface-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-surface-200"
            >
              <div className="bg-brand-500 p-6 text-white flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight mb-1">Charging Receipt</h2>
                  <p className="text-brand-100 text-sm">{new Date(selectedReceipt.start_time).toLocaleString()}</p>
                </div>
                <button 
                  onClick={() => setSelectedReceipt(null)}
                  className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors backdrop-blur-md"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="flex items-center gap-4 pb-6 border-b border-surface-100">
                  <div className="w-12 h-12 bg-surface-100 text-brand-600 rounded-2xl flex items-center justify-center">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-surface-900 text-lg">{selectedReceipt.station_name}</h3>
                    <p className="text-surface-500 text-sm">Station #{selectedReceipt.port_id}</p>
                  </div>
                </div>

                {(() => {
                  const details = calculateDetails(selectedReceipt.start_time, selectedReceipt.end_time);
                  return (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-surface-50 p-4 rounded-2xl border border-surface-100">
                          <div className="flex items-center gap-2 text-surface-500 mb-1">
                            <Clock className="w-4 h-4" />
                            <span className="text-xs font-semibold uppercase tracking-wider">Duration</span>
                          </div>
                          <p className="font-bold text-surface-900">{details.duration}</p>
                        </div>
                        <div className="bg-surface-50 p-4 rounded-2xl border border-surface-100">
                          <div className="flex items-center gap-2 text-surface-500 mb-1">
                            <Zap className="w-4 h-4 text-amber-500" />
                            <span className="text-xs font-semibold uppercase tracking-wider">Energy</span>
                          </div>
                          <p className="font-bold text-surface-900">{details.energy}</p>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-surface-100 flex justify-between items-center">
                        <div className="flex items-center gap-2 text-surface-600">
                          <CreditCard className="w-5 h-5" />
                          <span className="font-semibold">Total Cost</span>
                        </div>
                        <span className="text-3xl font-extrabold text-surface-900">{details.cost}</span>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="bg-surface-50 p-4 text-center border-t border-surface-100">
                <p className="text-xs font-medium text-surface-400 uppercase tracking-wider">
                  Transaction #{selectedReceipt.reservation_id} • Status: {selectedReceipt.status}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ChargingHistory;
