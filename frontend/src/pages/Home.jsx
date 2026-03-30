import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BatteryCharging, MapPin, Zap } from 'lucide-react';
import Threads from '../components/Threads';

const Home = () => {
  return (
    <div className="relative min-h-screen w-full bg-brand-50 overflow-hidden">
      <div className="absolute -top-[25rem] -left-10 w-[120%] h-[150%] z-0 opacity-30 pointer-events-none">
        <Threads
          amplitude={1}
          distance={0}
          enableMouseInteraction
          color={[0.114, 0.114, 0.122]}
        />
      </div>
      <div className="max-w-7xl mx-auto pt-24 pb-32 relative z-10">
        {/* Minimal background */}

      <div className="text-center max-w-4xl mx-auto mb-24 space-y-8 relative z-10">
        <motion.div
           initial={{ opacity: 0, scale: 0.8 }}
           animate={{ opacity: 1, scale: 1 }}
           className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-brand-500/20 shadow-sm text-brand-600 text-sm font-bold tracking-wide uppercase mb-4"
        >
          <Zap className="w-4 h-4" /> Powering the Future
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-6xl md:text-8xl font-extrabold tracking-tight text-surface-900 pb-2 leading-tight"
        >
          Intelligent EV <br />
          Charging Network
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-surface-600 max-w-2xl mx-auto leading-relaxed"
        >
          Find stations, book ports, and manage your charging sessions seamlessly from your beautifully designed dashboard.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8"
        >
          <Link to="/register" className="btn-primary text-lg px-10 py-4 w-full sm:w-auto">
            Join the Network
          </Link>
          <Link to="/login" className="btn-secondary text-lg px-10 py-4 w-full sm:w-auto">
            Login
          </Link>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 relative z-10">
        <FeatureCard 
          icon={<MapPin className="w-8 h-8 text-surface-900" />}
          title="Locate Stations"
          description="View real-time availability of EV charging stations near your location or planned route."
          delay={0.4}
        />
        <FeatureCard 
          icon={<Zap className="w-8 h-8 text-surface-900" />}
          title="Instant Booking"
          description="Reserve high-speed CCS or Type 2 ports to guarantee a spot when you arrive."
          delay={0.5}
        />
        <FeatureCard 
          icon={<BatteryCharging className="w-8 h-8 text-surface-900" />}
          title="Session Tracking"
          description="Monitor your energy consumption, cost, and charging time directly from the portal."
          delay={0.6}
        />
      </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass-panel p-10 group"
  >
    <div className="mb-6 w-16 h-16 rounded-2xl bg-surface-50 border border-surface-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <h3 className="text-2xl font-bold text-surface-900 mb-4">{title}</h3>
    <p className="text-surface-600 leading-relaxed text-base">{description}</p>
  </motion.div>
)

export default Home;
