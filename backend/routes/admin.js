const express = require('express');
const router = express.Router();
const db = require('../db');

// Create Station (Admin only typically)
router.post('/stations', async (req, res) => {
    try {
        const { station_name, location, city, latitude, longitude, total_ports, operator, status } = req.body;

        const sql = `
            INSERT INTO STATIONS (name, location_address, city, latitude, longitude, total_ports, operator, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const result = await db.execute(sql, [
            station_name, 
            location, 
            city || null, 
            latitude, 
            longitude, 
            total_ports || 0, 
            operator || 'Independent', 
            status || 'active'
        ]);

        res.status(201).json({ message: 'Station created successfully' });
    } catch (err) {
        console.error('Admin create station error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Add point to station
router.post('/ports', async (req, res) => {
    try {
        const { station_id, port_type, power_kw, status } = req.body;

        const sql = `
            INSERT INTO PORTS (station_id, port_type, kw_power, status)
            VALUES (?, ?, ?, ?)
        `;
        await db.execute(sql, [
            station_id, 
            port_type, 
            power_kw, 
            status || 'available'
        ]);

        res.status(201).json({ message: 'Port added successfully' });
    } catch (err) {
        console.error('Admin add port error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
