const express = require('express');
const router = express.Router();
const db = require('../db');

// Add a vehicle
router.post('/', async (req, res) => {
    try {
        const { user_id, vehicle_model, battery_capacity, license_plate } = req.body;
        
        if (!user_id || !license_plate || !vehicle_model || !battery_capacity) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const sql = `
            INSERT INTO VEHICLES (user_id, make_model, battery_capacity_kwh, license_plate)
            VALUES (?, ?, ?, ?)
        `;
        
        const result = await db.execute(sql, [user_id, vehicle_model, battery_capacity, license_plate]);
        // MySQL with mysql2 promise returns rows as an array, but for INSERT it returns an object.
        // However, the wrapper returns { rows }, and rows contains the Insert result object
        res.status(201).json({ message: 'Vehicle added successfully', vehicle_id: result.rows.insertId });

    } catch (err) {
        console.error('Add vehicle error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get user vehicles
router.get('/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const sql = `SELECT * FROM VEHICLES WHERE user_id = ? ORDER BY created_at DESC`;
        const result = await db.execute(sql, [userId]);
        res.json(result.rows || []);
    } catch (err) {
        console.error('Get vehicles error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
