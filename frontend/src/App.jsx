import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Stations from './pages/Stations';
import StationDetails from './pages/StationDetails';
import BookCharging from './pages/BookCharging';
import MyReservations from './pages/MyReservations';
import ChargingHistory from './pages/ChargingHistory';
import AdminDashboard from './pages/AdminDashboard';
import MyVehicles from './pages/MyVehicles';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        <Navbar />
        <main className="flex-grow pt-20 px-6">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/stations" element={<Stations />} />
            <Route path="/stations/:id" element={<StationDetails />} />
            <Route path="/book/:portId" element={<BookCharging />} />
            <Route path="/reservations" element={<MyReservations />} />
            <Route path="/history" element={<ChargingHistory />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/vehicles" element={<MyVehicles />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
