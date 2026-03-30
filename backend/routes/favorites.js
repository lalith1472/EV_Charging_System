const express = require('express');
const router = express.Router();
const db = require('../db');

// Add a station to favorites
router.post('/', async (req, res) => {
    try {
        const { user_id, station_id } = req.body;
        
        if (!user_id || !station_id) {
            return res.status(400).json({ error: 'Missing defined fields' });
        }

        const sql = 'INSERT INTO FAVORITES (user_id, station_id) VALUES (?, ?)';
        const result = await db.execute(sql, [user_id, station_id]);
        
        res.status(201).json({ message: 'Station added to favorites', favorite_id: result.rows.insertId });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Station is already favorited by this user' });
        }
        console.error('Add favorite error:', err);
        return res.status(500).json({ error: 'Database error' });
    }
});

// Get user's favorited stations
router.get('/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        
        const sql = `
            SELECT f.favorite_id, f.created_at, s.* 
            FROM FAVORITES f
            JOIN STATIONS s ON f.station_id = s.station_id
            WHERE f.user_id = ?
            ORDER BY f.created_at DESC
        `;
        
        const result = await db.execute(sql, [userId]);
        res.json(result.rows || []);
    } catch (err) {
        console.error('Get favorites error:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Remove a station from favorites
router.delete('/:favoriteId', async (req, res) => {
    try {
        const { favoriteId } = req.params;
        
        const sql = 'DELETE FROM FAVORITES WHERE favorite_id = ?';
        const result = await db.execute(sql, [favoriteId]);
        
        if (result.rows.affectedRows === 0) {
            return res.status(404).json({ error: 'Favorite not found' });
        }
        res.json({ message: 'Favorite removed successfully' });
    } catch (err) {
        console.error('Remove favorite error:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

module.exports = router;
