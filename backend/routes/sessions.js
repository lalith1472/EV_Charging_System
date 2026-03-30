const express = require('express');
const router = express.Router();
const db = require('../db');

// Start Charging Session
router.post('/start', async (req, res) => {
    try {
        const { reservation_id, user_id, port_id, vehicle_id } = req.body;

        const sql = `
            INSERT INTO CHARGING_SESSIONS (reservation_id, user_id, port_id, start_time, vehicle_id)
            VALUES (?, ?, ?, CURRENT_TIMESTAMP, ?)
        `;
        const result = await db.execute(sql, [reservation_id || null, user_id, port_id, vehicle_id || null]);
        
        const insertId = result.rows ? result.rows.insertId : null;

        // Phase 7: Insert into active_charging_sessions and update port
        const batteryStart = Math.floor(Math.random() * 30) + 10; // 10-40% 
        const batteryTarget = 100;

        const stationSql = `SELECT station_id FROM PORTS WHERE port_id = ?`;
        const stationRes = await db.execute(stationSql, [port_id]);
        const station_id = stationRes.rows && stationRes.rows.length > 0 ? stationRes.rows[0].station_id : null;

        if (station_id && insertId) {
            const activeSql = `
                INSERT INTO active_charging_sessions (active_session_id, vehicle_id, user_id, station_id, port_id, battery_start_percent, battery_current_percent, battery_target_percent, charging_status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Charging')
            `;
            // Using the real session_id as the primary key for active_session_id ensures 1:1 mapping and easy querying later.
            await db.execute(activeSql, [insertId, vehicle_id || null, user_id, station_id, port_id, batteryStart, batteryStart, batteryTarget]);
            
            // Set port busy
            const updatePortSql = `UPDATE PORTS SET status = 'busy' WHERE port_id = ?`;
            await db.execute(updatePortSql, [port_id]);
        }

        res.status(201).json({ message: 'Session started successfully', session_id: insertId });
    } catch (err) {
        console.error('Start session error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get Active Charging Sessions for User
router.get('/active/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const sql = `
            SELECT 
                cs.session_id, cs.start_time, cs.reservation_id,
                v.make_model as vehicle_model, v.battery_capacity_kwh,
                p.kw_power, p.port_type,
                s.name as station_name
            FROM CHARGING_SESSIONS cs
            LEFT JOIN VEHICLES v ON cs.vehicle_id = v.vehicle_id
            JOIN PORTS p ON cs.port_id = p.port_id
            JOIN STATIONS s ON p.station_id = s.station_id
            WHERE cs.user_id = ? AND cs.end_time IS NULL
        `;
        const result = await db.execute(sql, [userId]);
        
        res.status(200).json(result.rows || []);
    } catch (err) {
        console.error('Fetch active sessions error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Stop Charging Session
router.post('/stop', async (req, res) => {
    try {
        const { session_id, energy_used_kwh, duration_minutes, cost } = req.body;

        const updateSessionSql = `
            UPDATE CHARGING_SESSIONS 
            SET end_time = CURRENT_TIMESTAMP, energy_consumed_kwh = ?, duration_minutes = ?, total_cost = ?
            WHERE session_id = ?
        `;
        await db.execute(updateSessionSql, [energy_used_kwh || 0, duration_minutes || 0, cost || 0, session_id]);

        // Phase 7: Mark active table as stopped
        const stopActiveSql = `UPDATE active_charging_sessions SET charging_status = 'Stopped' WHERE active_session_id = ?`;
        await db.execute(stopActiveSql, [session_id]);

        // Free port
        const getPortSql = `SELECT port_id FROM CHARGING_SESSIONS WHERE session_id = ?`;
        const portRes = await db.execute(getPortSql, [session_id]);
        if (portRes.rows && portRes.rows.length > 0) {
            const port_id = portRes.rows[0].port_id;
            const updatePortSql = `UPDATE PORTS SET status = 'available' WHERE port_id = ?`;
            await db.execute(updatePortSql, [port_id]);
        }

        res.status(200).json({ message: 'Session stopped successfully' });
    } catch (err) {
        console.error('Stop session error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
