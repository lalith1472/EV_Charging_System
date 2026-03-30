import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Battery, Zap, DollarSign, Clock, TrendingUp } from 'lucide-react';
import axios from 'axios';

const ChargingEstimator = ({ selectedPort, onSelectionChange }) => {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [currentCharge, setCurrentCharge] = useState(20);
  const [targetCharge, setTargetCharge] = useState(80);
  
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (user) {
      axios.get(`http://localhost:5001/api/vehicles/user/${user.id}`)
        .then(res => {
          setVehicles(res.data);
          if (res.data.length > 0) {
            setSelectedVehicle(res.data[0]);
          }
        })
        .catch(err => console.error('Failed to load vehicles', err));
    }
  }, []);

  // Calculate estimates
  const batteryCapacity = selectedVehicle ? parseFloat(selectedVehicle.battery_capacity_kwh || 50) : 50; // Default 50kWh
  const powerKw = selectedPort ? parseFloat(selectedPort.KW_POWER) : 22; // Default 22kW
  
  // Charge needed in kWh
  const chargePercentageNeeded = Math.max(0, targetCharge - currentCharge);
  const kwhNeeded = (batteryCapacity * chargePercentageNeeded) / 100;
  
  // Time in hours
  // Add 15% inefficiency factor for real-world charging curve dropping off near 80%+
  const inefficiencyFactor = targetCharge > 80 ? 1.25 : 1.15;
  const estimatedTimeHours = (kwhNeeded / powerKw) * inefficiencyFactor;

  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange({
        vehicle: selectedVehicle,
        currentCharge,
        targetCharge,
        batteryCapacity,
        powerKw,
        kwhNeeded,
        estimatedTimeHours
      });
    }
  }, [selectedVehicle, currentCharge, targetCharge, batteryCapacity, powerKw, kwhNeeded, estimatedTimeHours, onSelectionChange]);
  
  const formatTime = (hours) => {
    if (hours === 0) return '0 min';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    if (h === 0) return `${m} min`;
    return `${h} hr ${m} min`;
  };

  // Cost estimation (Rs 18 per kWh for fast charging)
  const costPerKwh = 18; 
  const estimatedCost = kwhNeeded * costPerKwh;

  return (
    <div className="glass-panel p-6 mt-6 border border-brand-500/20 bg-brand-50/20">
      <h3 className="font-bold text-lg text-surface-900 mb-4 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-brand-500" />
        Smart Estimator
      </h3>
      
      <div className="space-y-5">
        
        {/* Vehicle Selection */}
        <div>
          <label className="text-xs font-bold text-surface-500 uppercase tracking-wider mb-2 block">Your Vehicle</label>
          {vehicles.length > 0 ? (
            <select 
              className="w-full bg-white border border-surface-200 rounded-xl px-3 py-2 text-sm text-surface-900 focus:ring-1 focus:ring-brand-500 outline-none"
              value={selectedVehicle?.vehicle_id || ''}
              onChange={(e) => setSelectedVehicle(vehicles.find(v => v.vehicle_id === parseInt(e.target.value)))}
            >
              {vehicles.map(v => (
                <option key={v.vehicle_id} value={v.vehicle_id}>
                  {v.make_model} ({v.battery_capacity_kwh} kWh)
                </option>
              ))}
            </select>
          ) : (
            <div className="text-sm text-surface-500 italic bg-surface-50 p-2 rounded-lg border border-surface-200">
              Using default 50kWh EV model. Add a vehicle in Dashboard for accurate estimates.
            </div>
          )}
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-surface-700">Current Charge</span>
              <span className="font-bold text-surface-900">{currentCharge}%</span>
            </div>
            <input 
              type="range" 
              min="0" max="95" 
              value={currentCharge}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setCurrentCharge(val);
                if (val >= targetCharge) setTargetCharge(val + 5);
              }}
              className="w-full accent-surface-500 h-1.5 bg-surface-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-surface-700">Target Charge</span>
              <span className="font-bold text-brand-600">{targetCharge}%</span>
            </div>
            <input 
              type="range" 
              min="5" max="100" 
              value={targetCharge}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setTargetCharge(Math.max(val, currentCharge + 5));
              }}
              className="w-full accent-brand-500 h-1.5 bg-surface-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="bg-white p-3 rounded-xl border border-surface-200 flex items-start gap-3">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-surface-500 uppercase">Est. Time</p>
              <p className="text-lg font-black text-surface-900">{formatTime(estimatedTimeHours)}</p>
            </div>
          </div>
          
          <div className="bg-white p-3 rounded-xl border border-surface-200 flex items-start gap-3">
            <div className="p-2 bg-green-50 text-green-600 rounded-lg shrink-0">
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-surface-500 uppercase">Est. Cost</p>
              <p className="text-lg font-black text-surface-900">₹{Math.round(estimatedCost)}</p>
            </div>
          </div>
        </div>
        
        <div className="text-xs text-center text-surface-400 mt-2">
          *Estimates based on {powerKw}kW delivery. Actual time may vary due to thermal throttling.
        </div>
      </div>
    </div>
  );
};

export default ChargingEstimator;
