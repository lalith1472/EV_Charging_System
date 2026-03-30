const express = require('express');
const router = express.Router();
const db = require('../db');

// Add a review
router.post('/', async (req, res) => {
    try {
        const { user_id, station_id, rating, comment } = req.body;
        
        if (!user_id || !station_id || !rating) {
            return res.status(400).json({ error: 'Missing defined fields' });
        }

        const sql = 'INSERT INTO REVIEWS (user_id, station_id, rating, comments) VALUES (?, ?, ?, ?)';
        const result = await db.execute(sql, [user_id, station_id, rating, comment || null]);
        
        res.status(201).json({ message: 'Review added successfully', review_id: result.rows.insertId });
    } catch (err) {
        console.error('Add review error:', err);
        return res.status(500).json({ error: 'Database error' });
    }
});

// Get reviews for a station
router.get('/station/:stationId', async (req, res) => {
    try {
        const { stationId } = req.params;
        
        const sql = `
            SELECT r.review_id, r.rating, r.comments, r.review_date, u.name as user_name
            FROM REVIEWS r
            JOIN USERS u ON r.user_id = u.user_id
            WHERE r.station_id = ?
            ORDER BY r.review_date DESC
        `;
        
        const result = await db.execute(sql, [stationId]);
        res.json(result.rows || []);
    } catch (err) {
        console.error('Get reviews error:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

module.exports = router;
