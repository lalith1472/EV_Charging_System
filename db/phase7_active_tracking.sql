USE ev_charging_db;

-- 1. Fix the Port Statuses
SET @constraint_name = (
    SELECT CONSTRAINT_NAME 
    FROM information_schema.table_constraints 
    WHERE TABLE_NAME = 'PORTS' 
      AND CONSTRAINT_TYPE = 'CHECK' 
      AND CONSTRAINT_SCHEMA = 'ev_charging_db'
    LIMIT 1
);

SET @sql = IF(@constraint_name IS NOT NULL, 
              CONCAT('ALTER TABLE PORTS DROP CHECK ', @constraint_name), 
              'SELECT 1');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE PORTS SET status = 'available' WHERE status IN ('Available', 'available', '1');
UPDATE PORTS SET status = 'busy' WHERE status IN ('Occupied', 'busy');
UPDATE PORTS SET status = 'offline' WHERE status IN ('Maintenance', 'offline', '0');

-- Make sure we only add constraint if data is perfectly clean
ALTER TABLE PORTS ADD CONSTRAINT chk_port_status_new CHECK (status IN ('available', 'busy', 'offline'));


-- 2. Create the real-time active charging sessions tracking table
CREATE TABLE IF NOT EXISTS active_charging_sessions (
    active_session_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT,
    user_id INT,
    station_id INT,
    port_id INT,
    battery_start_percent FLOAT NOT NULL DEFAULT 0,
    battery_current_percent FLOAT NOT NULL DEFAULT 0,
    battery_target_percent FLOAT NOT NULL DEFAULT 100,
    energy_delivered_kwh FLOAT NOT NULL DEFAULT 0,
    charging_status VARCHAR(20) DEFAULT 'Charging' CHECK (charging_status IN ('Charging', 'Completed', 'Stopped', 'Failed')),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES VEHICLES(vehicle_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE,
    FOREIGN KEY (station_id) REFERENCES STATIONS(station_id) ON DELETE CASCADE,
    FOREIGN KEY (port_id) REFERENCES PORTS(port_id) ON DELETE CASCADE
);
