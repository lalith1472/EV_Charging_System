import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalStations: 0, activeChargers: 0, totalSessions: 0, revenue: 0 });
  
  // Dummy data for charts to show recharts integration visually
  const revenueData = [
    { name: 'Mon', amount: 120 }, { name: 'Tue', amount: 300 },
    { name: 'Wed', amount: 200 }, { name: 'Thu', amount: 450 },
    { name: 'Fri', amount: 600 }, { name: 'Sat', amount: 800 },
    { name: 'Sun', amount: 750 }
  ];

  const sessionData = [
    { time: '00:00', sessions: 5 }, { time: '04:00', sessions: 2 },
    { time: '08:00', sessions: 45 }, { time: '12:00', sessions: 60 },
    { time: '16:00', sessions: 55 }, { time: '20:00', sessions: 30 }
  ];

  useEffect(() => {
    // In a real app we'd fetch this from our admin endpoints.
    // For now we'll simulate fetching metrics:
    fetch('http://localhost:5001/api/stations')
      .then(res => res.json())
      .then(data => {
        const totalStat = data.length;
        let chargers = 0;
        data.forEach(s => {
          if (s.PORTS) chargers += s.PORTS.length;
        });
        setStats({
          totalStations: totalStat,
          activeChargers: chargers,
          totalSessions: 1248, // Simulated
          revenue: 15420 // Simulated
        });
      });
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto py-8 px-4"
    >
      <div className="mb-10">
        <h1 className="text-3xl lg:text-5xl font-extrabold text-surface-900 tracking-tight mb-2">
          Admin Dashboard
        </h1>
        <p className="text-surface-500 text-lg">System Overview and Analytics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { title: 'Total Stations', value: stats.totalStations, color: 'from-blue-500 to-cyan-500' },
          { title: 'Active Chargers', value: stats.activeChargers, color: 'from-emerald-500 to-teal-400' },
          { title: 'Total Sessions', value: stats.totalSessions, color: 'from-purple-500 to-indigo-500' },
          { title: 'Revenue', value: `$${stats.revenue.toLocaleString()}`, color: 'from-orange-500 to-amber-400' }
        ].map((kpi, i) => (
          <motion.div 
            key={kpi.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel p-6 relative overflow-hidden"
          >
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br ${kpi.color} opacity-10 blur-2xl rounded-full`}></div>
            <h3 className="text-surface-500 font-medium tracking-wide mb-2">{kpi.title}</h3>
            <p className="text-4xl font-bold text-surface-900">{kpi.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Chart */}
        <div className="glass-panel p-6 sm:p-8">
          <h3 className="text-xl font-bold mb-6 text-surface-900 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-brand-500"></span>
            Weekly Revenue
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#22c55e', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sessions Chart */}
        <div className="glass-panel p-6 sm:p-8">
          <h3 className="text-xl font-bold mb-6 text-surface-900 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-accent-500"></span>
            Sessions Today
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sessionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="sessions" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
