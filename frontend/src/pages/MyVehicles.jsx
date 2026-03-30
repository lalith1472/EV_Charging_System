import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Car, Battery, Hash, Plus, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    vehicle_model: '',
    battery_capacity: '',
    license_plate: ''
  });
  
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchVehicles();
  }, [navigate]);

  const fetchVehicles = async () => {
    try {
      const res = await axios.get(`http://localhost:5001/api/vehicles/user/${user.id}`);
      setVehicles(res.data);
    } catch (err) {
      console.error('Failed to fetch vehicles', err);
      setError('Failed to load your vehicles.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await axios.post('http://localhost:5001/api/vehicles', {
        user_id: user.id,
        ...formData,
        battery_capacity: parseFloat(formData.battery_capacity)
      });
      setShowAddModal(false);
      setFormData({ vehicle_model: '', battery_capacity: '', license_plate: '' });
      fetchVehicles(); // Refresh the list
    } catch (err) {
      console.error('Failed to add vehicle', err);
      setError(err.response?.data?.error || 'Failed to register the vehicle.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="w-12 h-12 border-4 border-surface-200 border-t-surface-900 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold mb-2 text-surface-900 tracking-tight">My Vehicles</h1>
          <p className="text-surface-500 text-lg">Manage your registered electric vehicles</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary"
        >
          <Plus className="w-5 h-5" /> Add New Vehicle
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
          {error}
        </div>
      )}

      {vehicles.length === 0 ? (
        <div className="glass-panel p-16 text-center">
          <div className="w-20 h-20 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Car className="w-10 h-10 text-surface-400" />
          </div>
          <h3 className="text-2xl font-bold text-surface-900 mb-2">No vehicles found</h3>
          <p className="text-surface-500 mb-8 max-w-md mx-auto">You haven't registered any electric vehicles yet. Add a vehicle to get accurate charging estimates and smart recommendations.</p>
          <button onClick={() => setShowAddModal(true)} className="btn-secondary mx-auto">
            Register Vehicle
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((vehicle, idx) => (
            <motion.div 
              key={vehicle.vehicle_id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-panel p-6 border border-surface-200 hover:border-surface-300 transition-colors"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-surface-100 rounded-2xl">
                  <Car className="w-7 h-7 text-surface-700" />
                </div>
                <button className="text-surface-400 hover:text-surface-900 transition-colors">
                  <Settings className="w-5 h-5" />
                </button>
              </div>
              
              <h3 className="text-xl font-bold text-surface-900 mb-4">{vehicle.make_model || vehicle.vehicle_model}</h3>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-surface-600">
                  <Battery className="w-5 h-5 text-surface-400" />
                  <span className="font-medium">{vehicle.battery_capacity_kwh || vehicle.battery_capacity} kWh</span>
                </div>
                <div className="flex items-center gap-3 text-surface-600">
                  <Hash className="w-5 h-5 text-surface-400" />
                  <span className="font-medium uppercase tracking-wider">{vehicle.license_plate || 'Not Disclosed'}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Vehicle Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-900/40 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface-50 p-8 rounded-3xl w-full max-w-md shadow-2xl border border-surface-200"
          >
            <h2 className="text-2xl font-bold text-surface-900 mb-6">Register a Vehicle</h2>
            <form onSubmit={handleAddVehicle} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-surface-700 ml-1">Make & Model</label>
                <input 
                  type="text" 
                  required
                  value={formData.vehicle_model}
                  onChange={(e) => setFormData({...formData, vehicle_model: e.target.value})}
                  className="input-field"
                  placeholder="e.g. Tesla Model 3 Long Range"
                />
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-surface-700 ml-1">Battery Capacity (kWh)</label>
                <input 
                  type="number" 
                  step="0.1"
                  required
                  value={formData.battery_capacity}
                  onChange={(e) => setFormData({...formData, battery_capacity: e.target.value})}
                  className="input-field"
                  placeholder="e.g. 75"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-surface-700 ml-1">License Plate Number</label>
                <input 
                  type="text" 
                  value={formData.license_plate}
                  onChange={(e) => setFormData({...formData, license_plate: e.target.value})}
                  className="input-field uppercase"
                  placeholder="KA 01 EG 1234"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Add Vehicle
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default MyVehicles;
