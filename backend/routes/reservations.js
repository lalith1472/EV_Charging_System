const express = require('express');
const router = express.Router();
const db = require('../db');

// Create Reservation
router.post('/', async (req, res) => {
    try {
        const { user_id, port_id, start_time, end_time, vehicle_id } = req.body;

        // 1. Check if port is available
        const portSql = `SELECT status, kw_power FROM PORTS WHERE port_id = ?`;
        const portResult = await db.execute(portSql, [port_id]);

        if (portResult.rows.length === 0) {
            return res.status(404).json({ error: 'Port not found' });
        }

        if ((portResult.rows[0].status || '').toLowerCase() !== 'available') {
            return res.status(400).json({ error: 'Port is not available' });
        }

        // 2. Insert Reservation
        const sql = `
            INSERT INTO RESERVATIONS (user_id, port_id, start_time, end_time, status, vehicle_id)
            VALUES (?, ?, ?, ?, 'Active', ?)
        `;
        const result = await db.execute(sql, [user_id, port_id, start_time, end_time, vehicle_id || null]);
        
        const insertId = result.rows ? result.rows.insertId : null;

        // 3. Update Port Status to busy
        const updatePortSql = `UPDATE PORTS SET status = 'busy' WHERE port_id = ?`;
        await db.execute(updatePortSql, [port_id]);

        res.status(201).json({ message: 'Reservation created successfully', reservation_id: insertId });
    } catch (err) {
        console.error('Reservation Error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get user reservations
router.get('/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const sql = `
            SELECT r.*, p.port_type, s.name as station_name 
            FROM RESERVATIONS r
            JOIN PORTS p ON r.port_id = p.port_id
            JOIN STATIONS s ON p.station_id = s.station_id
            WHERE r.user_id = ?
            ORDER BY r.start_time DESC
        `;
        const result = await db.execute(sql, [userId]);
        // Format to map with existing frontend uppercase variables (if applicable, though frontend currently doesn't render reservations list yet)
        res.json(result.rows || []);
    } catch (err) {
        console.error('Fetch reservations error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Start Charging Session
router.post('/:id/start', async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id, port_id } = req.body; 

        const sql = `
            INSERT INTO CHARGING_SESSIONS (user_id, port_id, start_time)
            VALUES (?, ?, CURRENT_TIMESTAMP)
        `;
        await db.execute(sql, [user_id, port_id]);

        res.status(200).json({ message: 'Charging session started' });
    } catch (err) {
        console.error('Start session error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// End Charging Session (Simulation)
router.post('/session/:sessionId/end', async (req, res) => {
    try {
        const { sessionId } = req.params;
        
        const energyConsumed = (Math.random() * (50 - 20) + 20).toFixed(2);
        const cost = (energyConsumed * 18).toFixed(2);

        const updateSessionSql = `
            UPDATE CHARGING_SESSIONS 
            SET end_time = CURRENT_TIMESTAMP, energy_consumed_kwh = ?, total_cost = ?
            WHERE session_id = ?
        `;
        await db.execute(updateSessionSql, [energyConsumed, cost, sessionId]);

        const paymentSql = `
            INSERT INTO PAYMENTS (session_id, amount, payment_method, status)
            VALUES (?, ?, 'Credit Card', 'Completed')
        `;
        await db.execute(paymentSql, [sessionId, cost]);

        const getPortSql = `SELECT port_id FROM CHARGING_SESSIONS WHERE session_id = ?`;
        const portRes = await db.execute(getPortSql, [sessionId]);
        if (portRes.rows && portRes.rows.length > 0) {
            const port_id = portRes.rows[0].port_id;
            const updatePortSql = `UPDATE PORTS SET status = 'available' WHERE port_id = ?`;
            await db.execute(updatePortSql, [port_id]);
        }

        res.status(200).json({ message: 'Charging stopped and payment processed', cost, energyConsumed });
    } catch (err) {
        console.error('End session error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Cancel User Reservation
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Check reservation
        const getResSql = `SELECT port_id, status FROM RESERVATIONS WHERE reservation_id = ?`;
        const resResult = await db.execute(getResSql, [id]);
        
        if (!resResult.rows || resResult.rows.length === 0) {
            return res.status(404).json({ error: 'Reservation not found' });
        }
        
        if (resResult.rows[0].status !== 'Active') {
            return res.status(400).json({ error: 'Can only cancel active reservations' });
        }

        const portId = resResult.rows[0].port_id;

        // 2. Set Reservation to Cancelled
        const cancelSql = `UPDATE RESERVATIONS SET status = 'Cancelled' WHERE reservation_id = ?`;
        await db.execute(cancelSql, [id]);

        // 3. Free up Port
        const updatePortSql = `UPDATE PORTS SET status = 'available' WHERE port_id = ?`;
        await db.execute(updatePortSql, [portId]);

        res.json({ message: 'Reservation cancelled successfully' });
    } catch (err) {
        console.error('Cancel reservation error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
