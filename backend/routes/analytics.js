const express = require('express');
const router = express.Router();
const db = require('../db');

// Get Peak Hours
router.get('/peak-hours', async (req, res) => {
    try {
        // We can just call our stored procedure
        const sql = `CALL detect_peak_hours()`;
        const result = await db.execute(sql);
        
        // Stored procedures return multiple result sets, [ [rows], okPacket ]
        // Our db.execute wrapper returns { rows }. 
        // For a CALL statement, rows is an array of arrays. The first array contains the result set.
        let peakHours = [];
        if (result.rows && Array.isArray(result.rows) && result.rows.length > 0) {
            peakHours = result.rows[0];
        }

        res.json({ peak_hours: peakHours });
    } catch (err) {
        console.error('Peak hours error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
