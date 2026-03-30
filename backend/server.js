const express = require('express');
const cors = require('cors');
const db = require('./db');

require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth');
const stationRoutes = require('./routes/stations');
const reservationRoutes = require('./routes/reservations');
const vehicleRoutes = require('./routes/vehicles');
const reviewRoutes = require('./routes/reviews');
const adminRoutes = require('./routes/admin');
const sessionRoutes = require('./routes/sessions');
const favoritesRoutes = require('./routes/favorites');
const analyticsRoutes = require('./routes/analytics');
const chargingRoutes = require('./routes/charging');

app.use('/api/auth', authRoutes);
app.use('/api/stations', stationRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/charging', chargingRoutes);

const PORT = process.env.PORT || 5001;

async function startServer() {
    await db.initialize();
    
    // Phase 7: Start the Real-time Charging Simulation Loop
    setInterval(async () => {
        try {
            // Increment battery and energy globally for Active sessions
            const updateSql = `
                UPDATE active_charging_sessions 
                SET battery_current_percent = LEAST(battery_current_percent + 2, battery_target_percent), 
                    energy_delivered_kwh = energy_delivered_kwh + 0.5 
                WHERE charging_status = 'Charging' AND battery_current_percent < battery_target_percent
            `;
            await db.execute(updateSql);

            // Detect completed sessions automatically
            const fetchCompletedSql = `
                SELECT port_id, active_session_id 
                FROM active_charging_sessions 
                WHERE charging_status = 'Charging' AND battery_current_percent >= battery_target_percent
            `;
            const completedRes = await db.execute(fetchCompletedSql);
            const completedSessions = completedRes.rows || [];

            for (const session of completedSessions) {
                // Mark Completed
                const stopActiveSql = `UPDATE active_charging_sessions SET charging_status = 'Completed' WHERE active_session_id = ?`;
                await db.execute(stopActiveSql, [session.active_session_id]);

                // Free port
                const updatePortSql = `UPDATE PORTS SET status = 'available' WHERE port_id = ?`;
                await db.execute(updatePortSql, [session.port_id]);
            }
        } catch (err) {
            console.error("Simulation Loop Error:", err);
        }
    }, 60000); // 1 minute interval

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

startServer();

process.on('SIGINT', async () => {
    console.log('Shutting down...');
    await db.close();
    process.exit(0);
});
