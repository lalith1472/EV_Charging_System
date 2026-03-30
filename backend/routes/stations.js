const express = require('express');
const router = express.Router();
const db = require('../db');

// Get recommended stations based on load
router.get('/recommended', async (req, res) => {
    try {
        const { lat, lon, radius } = req.query;
        // Default to a central location (e.g. Bangalore center) if not provided
        const latitude = lat ? parseFloat(lat) : 12.9716;
        const longitude = lon ? parseFloat(lon) : 77.5946;
        const radiusKm = radius ? parseFloat(radius) : 50.0;
        
        const sql = `CALL recommend_station(?, ?, ?)`;
        const result = await db.execute(sql, [latitude, longitude, radiusKm]);
        
        // Handle result sets from stored procedures
        let recommended = [];
        if (result.rows && Array.isArray(result.rows) && result.rows.length > 0) {
            recommended = result.rows[0];
        }

        res.json(recommended);
    } catch (err) {
        console.error('Error fetching recommended stations:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all active stations with their ports
router.get('/', async (req, res) => {
    try {
        const stationsSql = `SELECT * FROM STATIONS WHERE is_active = 1`;
        const stationsResult = await db.execute(stationsSql);
        
        const stations = stationsResult.rows || [];

        // Fetch ports for all stations
        const portsSql = `SELECT * FROM PORTS`;
        const portsResult = await db.execute(portsSql);
        const allPorts = portsResult.rows || [];

        // Attach ports to their respective stations mapped for frontend using upper-case key emulation to not break UI code
        const stationsWithPorts = stations.map(station => {
            return {
                STATION_ID: station.station_id,
                NAME: station.name,
                LOCATION_ADDRESS: station.location_address,
                LATITUDE: station.latitude,
                LONGITUDE: station.longitude,
                IS_ACTIVE: station.is_active,
                PORTS: allPorts
                    .filter(p => p.station_id === station.station_id)
                    .map(p => ({
                        PORT_ID: p.port_id,
                        STATION_ID: p.station_id,
                        PORT_TYPE: p.port_type,
                        KW_POWER: p.kw_power,
                        STATUS: p.status
                    }))
            }
        });

        res.json(stationsWithPorts);
    } catch (err) {
        console.error('Error fetching stations:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get specific station details
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `SELECT * FROM STATIONS WHERE station_id = ?`;
        const result = await db.execute(sql, [id]);
        
        if (!result.rows || result.rows.length === 0) {
            return res.status(404).json({ error: 'Station not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error fetching station:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get ports for a station
router.get('/:id/ports', async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `SELECT * FROM PORTS WHERE station_id = ?`;
        const result = await db.execute(sql, [id]);
        res.json(result.rows || []);
    } catch (err) {
        console.error('Error fetching ports:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get reviews for a station
router.get('/:id/reviews', async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `
            SELECT r.*, u.full_name as user_name 
            FROM REVIEWS r
            JOIN USERS u ON r.user_id = u.user_id
            WHERE r.station_id = ?
            ORDER BY r.review_date DESC
        `;
        const result = await db.execute(sql, [id]);
        res.json(result.rows || []);
    } catch (err) {
        console.error('Error fetching reviews:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
