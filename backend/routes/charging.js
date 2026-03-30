const express = require('express');
const router = express.Router();
const db = require('../db');

// Get Active Charging Sessions Details per user
router.get('/active/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const sql = `
            SELECT 
                v.make_model as vehicle_model,
                s.name as station_name,
                p.port_type,
                p.kw_power,
                a.port_id,
                a.active_session_id as session_id,
                a.started_at as start_time,
                a.battery_current_percent,
                a.battery_target_percent,
                a.energy_delivered_kwh,
                -- simple estimated time remaining based on a hardcoded 2% charge per minute
                ROUND((a.battery_target_percent - a.battery_current_percent) / 2) as estimated_time_remaining
            FROM active_charging_sessions a
            LEFT JOIN VEHICLES v ON a.vehicle_id = v.vehicle_id
            JOIN STATIONS s ON a.station_id = s.station_id
            JOIN PORTS p ON a.port_id = p.port_id
            WHERE a.user_id = ? AND a.charging_status = 'Charging'
        `;
        const result = await db.execute(sql, [userId]);
        
        res.status(200).json(result.rows || []);
    } catch (err) {
        console.error('Fetch active charging sessions error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
