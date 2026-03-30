-- Phase 4 DBMS Improvements

-- 1. Add Database Indexes
-- 1. Add Database Indexes
-- Force execution will bypass errors if indexes already exist.
CREATE INDEX idx_user_email ON USERS(email);
CREATE INDEX idx_station_city ON STATIONS(city);
CREATE INDEX idx_port_station ON PORTS(station_id);
CREATE INDEX idx_reservation_user ON RESERVATIONS(user_id);



-- 2. Add Check Constraints
-- Note: MySQL 8.0.16+ supports CHECK constraints natively.
-- Attempt adding constraints directly.
ALTER TABLE PORTS ADD CONSTRAINT chk_port_status CHECK (status IN ('Available', 'Occupied', 'Maintenance', 'offline', 'busy', 'available', 'active'));

ALTER TABLE REVIEWS ADD CONSTRAINT chk_review_rating CHECK (rating >= 1 AND rating <= 5);


-- 3. Create Database Views

DROP VIEW IF EXISTS station_usage_view;
CREATE VIEW station_usage_view AS
SELECT s.name AS station_name, COUNT(cs.session_id) AS total_charging_sessions
FROM STATIONS s
LEFT JOIN PORTS p ON s.station_id = p.station_id
LEFT JOIN CHARGING_SESSIONS cs ON p.port_id = cs.port_id
GROUP BY s.station_id, s.name;


DROP VIEW IF EXISTS user_charging_history_view;
CREATE VIEW user_charging_history_view AS
SELECT u.full_name AS user_name, s.name AS station_name, cs.energy_consumed_kwh AS energy_used_kwh, cs.start_time AS session_date
FROM CHARGING_SESSIONS cs
JOIN USERS u ON cs.user_id = u.user_id
JOIN PORTS p ON cs.port_id = p.port_id
JOIN STATIONS s ON p.station_id = s.station_id
ORDER BY cs.start_time DESC;


-- 4. Add Stored Procedure

DELIMITER //

DROP PROCEDURE IF EXISTS calculate_session_cost //

CREATE PROCEDURE calculate_session_cost(
    IN energy_used_kwh DECIMAL(10,2),
    IN price_per_kwh DECIMAL(10,2),
    OUT total_cost DECIMAL(10,2)
)
BEGIN
    SET total_cost = energy_used_kwh * price_per_kwh;
END //

DELIMITER ;


-- 5 & 6. Add Analytics Table & Trigger

CREATE TABLE IF NOT EXISTS station_statistics (
    station_id INT PRIMARY KEY,
    total_sessions INT DEFAULT 0,
    total_energy_used DECIMAL(10,2) DEFAULT 0.00,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (station_id) REFERENCES STATIONS(station_id) ON DELETE CASCADE
);

-- Seed existing stats into station_statistics so the trigger has a row to update
INSERT INTO station_statistics (station_id, total_sessions, total_energy_used)
SELECT s.station_id, COUNT(cs.session_id), COALESCE(SUM(cs.energy_consumed_kwh), 0)
FROM STATIONS s
LEFT JOIN PORTS p ON s.station_id = p.station_id
LEFT JOIN CHARGING_SESSIONS cs ON p.port_id = cs.port_id
GROUP BY s.station_id
ON DUPLICATE KEY UPDATE 
    total_sessions = VALUES(total_sessions), 
    total_energy_used = VALUES(total_energy_used);

DELIMITER //

DROP TRIGGER IF EXISTS after_charging_session_insert //

CREATE TRIGGER after_charging_session_insert
AFTER INSERT ON CHARGING_SESSIONS
FOR EACH ROW
BEGIN
    DECLARE v_station_id INT;
    
    -- Find the station ID for the port
    SELECT station_id INTO v_station_id FROM PORTS WHERE port_id = NEW.port_id;
    
    -- Update the station_statistics table
    UPDATE station_statistics 
    SET total_sessions = total_sessions + 1,
        total_energy_used = total_energy_used + COALESCE(NEW.energy_consumed_kwh, 0)
    WHERE station_id = v_station_id;
END //

-- Optional Trigger: Handle updates when session ends (since energy_consumed_kwh is usually populated at the end of the session, not the start)
DROP TRIGGER IF EXISTS after_charging_session_update_stats //

CREATE TRIGGER after_charging_session_update_stats
AFTER UPDATE ON CHARGING_SESSIONS
FOR EACH ROW
BEGIN
    DECLARE v_station_id INT;
    
    -- When energy is populated (session ends)
    IF OLD.energy_consumed_kwh != NEW.energy_consumed_kwh OR (OLD.energy_consumed_kwh IS NULL AND NEW.energy_consumed_kwh IS NOT NULL) THEN
        SELECT station_id INTO v_station_id FROM PORTS WHERE port_id = NEW.port_id;
        
        UPDATE station_statistics 
        SET total_energy_used = total_energy_used + (NEW.energy_consumed_kwh - COALESCE(OLD.energy_consumed_kwh, 0))
        WHERE station_id = v_station_id;
    END IF;
END //

DELIMITER ;


-- 7. Add More Sample Data (8-10 Stations)

INSERT INTO STATIONS (name, city, location_address, latitude, longitude, is_active)
VALUES 
    -- Chennai (3 stations)
    ('GreenPower T-Nagar Plaza', 'Chennai', 'GN Chetty Road, T. Nagar, Chennai', 13.0418, 80.2341, 1),
    ('EcoCharge Velachery Mall', 'Chennai', '100 Feet Bypass Road, Velachery', 12.9815, 80.2180, 1),
    ('VoltNet OMR Gateway', 'Chennai', 'Rajiv Gandhi Salai, Sholinganallur', 12.9009, 80.2279, 1),

    -- Bangalore (4 stations)
    ('ZapFast Indiranagar', 'Bangalore', '100 Feet Road, Indiranagar', 12.9784, 77.6408, 1),
    ('ChargePoint Jayanagar', 'Bangalore', '4th Block, Jayanagar', 12.9250, 77.5938, 1),
    ('EcoCharge Manyata', 'Bangalore', 'Outer Ring Road, Hebbal', 13.0454, 77.6206, 1),
    ('VoltNet Electronictown', 'Bangalore', 'Electronic City Phase 1', 12.8399, 77.6770, 1),

    -- Hyderabad (3 stations)
    ('GreenPower HITEC', 'Hyderabad', 'Madhapur, HITEC City', 17.4435, 78.3800, 1),
    ('ZapFast Banjara', 'Hyderabad', 'Road No. 12, Banjara Hills', 17.4121, 78.4385, 1),
    ('ChargePoint Secunderabad', 'Hyderabad', 'Sardar Patel Road, Secunderabad', 17.4399, 78.4983, 1);

-- Script to seed 3 ports for the newly inserted 10 stations
DELIMITER //
DROP PROCEDURE IF EXISTS seed_phase4_ports //
CREATE PROCEDURE seed_phase4_ports()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE cur_station_id INT;
    DECLARE cur_station CURSOR FOR 
        SELECT station_id FROM STATIONS ORDER BY station_id DESC LIMIT 10;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    OPEN cur_station;

    read_loop: LOOP
        FETCH cur_station INTO cur_station_id;
        IF done THEN
            LEAVE read_loop;
        END IF;

        -- Ensure analytics rows exist so triggers don't fail
        INSERT IGNORE INTO station_statistics (station_id) VALUES (cur_station_id);
        INSERT IGNORE INTO Station_Analytics (station_id, total_ports) VALUES (cur_station_id, 3);
        INSERT IGNORE INTO Station_Ranking (station_id) VALUES (cur_station_id);

        -- Add 3 ports
        INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES 
        (cur_station_id, 'Type 2', 22.0, 'Available'),
        (cur_station_id, 'CCS', 150.0, 'Available'),
        (cur_station_id, 'CHAdeMO', 50.0, 'Occupied');
    END LOOP;

    CLOSE cur_station;
END //
DELIMITER ;

CALL seed_phase4_ports();
DROP PROCEDURE IF EXISTS seed_phase4_ports;
