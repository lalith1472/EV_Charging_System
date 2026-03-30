-- Phase 3 Analytics & Database Extensions: Advanced Triggers and Analytics

-- 1. Create Analytics Tables
CREATE TABLE IF NOT EXISTS Carbon_Savings (
    user_id INT PRIMARY KEY,
    total_kwh DECIMAL(10,2) DEFAULT 0,
    co2_saved DECIMAL(10,2) DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Peak_Hours (
    date DATE NOT NULL,
    hour INT NOT NULL,
    session_count INT DEFAULT 0,
    PRIMARY KEY (date, hour)
);

CREATE TABLE IF NOT EXISTS Station_Analytics (
    station_id INT PRIMARY KEY,
    active_sessions INT DEFAULT 0,
    avg_wait_time DECIMAL(5,2) DEFAULT 0,
    load_percentage DECIMAL(5,2) DEFAULT 0,
    total_ports INT DEFAULT 0,
    FOREIGN KEY (station_id) REFERENCES STATIONS(station_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Maintenance (
    maintenance_id INT AUTO_INCREMENT PRIMARY KEY,
    port_id INT NOT NULL,
    issue_type VARCHAR(100) NOT NULL,
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Pending', 'In Progress', 'Resolved') DEFAULT 'Pending',
    FOREIGN KEY (port_id) REFERENCES PORTS(port_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Fraud_Alerts (
    alert_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    alert_type VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Station_Ranking (
    station_id INT PRIMARY KEY,
    total_sessions INT DEFAULT 0,
    avg_rating DECIMAL(3,2) DEFAULT 0,
    `rank` INT DEFAULT 0,
    FOREIGN KEY (station_id) REFERENCES STATIONS(station_id) ON DELETE CASCADE
);

-- Initialize Carbon_Savings for existing users
INSERT INTO Carbon_Savings (user_id, total_kwh, co2_saved)
SELECT u.user_id, 0, 0 FROM USERS u
ON DUPLICATE KEY UPDATE user_id=VALUES(user_id);

-- Initialize Station_Analytics for existing stations
INSERT INTO Station_Analytics (station_id, active_sessions, total_ports, load_percentage)
SELECT s.station_id, 0, COUNT(p.port_id), 0
FROM STATIONS s
LEFT JOIN PORTS p ON s.station_id = p.station_id
GROUP BY s.station_id
ON DUPLICATE KEY UPDATE total_ports = VALUES(total_ports);

-- Initialize Station_Ranking for existing stations
INSERT INTO Station_Ranking (station_id, total_sessions, avg_rating, `rank`)
SELECT s.station_id, 0, 0, 0 FROM STATIONS s
ON DUPLICATE KEY UPDATE station_id=VALUES(station_id);

-- 2. Stored Procedures
DELIMITER //

DROP PROCEDURE IF EXISTS calculate_session_cost //
CREATE PROCEDURE calculate_session_cost (
    IN p_session_id INT,
    IN p_energy_used DECIMAL(8,2),
    IN p_cost DECIMAL(8,2)
)
BEGIN
    UPDATE CHARGING_SESSIONS 
    SET end_time = CURRENT_TIMESTAMP, 
        energy_consumed_kwh = p_energy_used, 
        total_cost = p_cost
    WHERE session_id = p_session_id;

    -- Update Analytics
    CALL calculate_carbon_savings(p_session_id, p_energy_used);
END //

DROP PROCEDURE IF EXISTS recommend_station //
CREATE PROCEDURE recommend_station (
    IN p_latitude DECIMAL(10,6),
    IN p_longitude DECIMAL(10,6),
    IN p_radius_km DECIMAL(5,2)
)
BEGIN
    SELECT s.station_id, s.name, s.location_address, sa.load_percentage,
      (6371 * acos(cos(radians(p_latitude)) * cos(radians(s.latitude)) * cos(radians(s.longitude) - radians(p_longitude)) + sin(radians(p_latitude)) * sin(radians(s.latitude)))) AS distance
    FROM STATIONS s
    JOIN Station_Analytics sa ON s.station_id = sa.station_id
    WHERE sa.load_percentage < 60 AND s.is_active = 1
    HAVING distance < p_radius_km
    ORDER BY sa.load_percentage ASC, distance ASC
    LIMIT 10;
END //

DROP PROCEDURE IF EXISTS calculate_carbon_savings //
CREATE PROCEDURE calculate_carbon_savings (
    IN p_session_id INT,
    IN p_kwh DECIMAL(10,2)
)
BEGIN
    DECLARE v_user_id INT;
    DECLARE v_co2 DECIMAL(10,2);
    
    SELECT user_id INTO v_user_id FROM CHARGING_SESSIONS WHERE session_id = p_session_id;
    
    IF v_user_id IS NOT NULL THEN
        -- Formula: energy_used_kwh * 0.82 kg CO2 per kWh
        SET v_co2 = p_kwh * 0.82;
        
        INSERT INTO Carbon_Savings (user_id, total_kwh, co2_saved)
        VALUES (v_user_id, p_kwh, v_co2)
        ON DUPLICATE KEY UPDATE 
            total_kwh = total_kwh + p_kwh,
            co2_saved = co2_saved + v_co2;
    END IF;
END //

DROP PROCEDURE IF EXISTS detect_peak_hours //
CREATE PROCEDURE detect_peak_hours ()
BEGIN
    -- Aggregates current data into the Peak_Hours table
    INSERT INTO Peak_Hours (date, hour, session_count)
    SELECT DATE(start_time), HOUR(start_time), COUNT(*)
    FROM CHARGING_SESSIONS
    GROUP BY DATE(start_time), HOUR(start_time)
    ON DUPLICATE KEY UPDATE session_count = VALUES(session_count);
    
    -- Returns top 5 peak hours across all days
    SELECT hour, SUM(session_count) as total_sessions
    FROM Peak_Hours
    GROUP BY hour
    ORDER BY total_sessions DESC
    LIMIT 5;
END //

DELIMITER ;

-- 3. Triggers

DELIMITER //

DROP TRIGGER IF EXISTS after_session_start_trigger //
CREATE TRIGGER after_session_start_trigger
AFTER INSERT ON CHARGING_SESSIONS
FOR EACH ROW
BEGIN
    DECLARE v_station_id INT;
    
    -- Find station ID
    SELECT station_id INTO v_station_id FROM PORTS WHERE port_id = NEW.port_id;
    
    -- Update Station Analytics
    UPDATE Station_Analytics 
    SET active_sessions = active_sessions + 1,
        load_percentage = CASE WHEN total_ports > 0 THEN ((active_sessions + 1) / total_ports) * 100 ELSE 0 END
    WHERE station_id = v_station_id;
    
    -- Update Station Ranking Session Count
    UPDATE Station_Ranking
    SET total_sessions = total_sessions + 1
    WHERE station_id = v_station_id;
END //

DROP TRIGGER IF EXISTS after_session_end_trigger //
CREATE TRIGGER after_session_end_trigger
BEFORE UPDATE ON CHARGING_SESSIONS
FOR EACH ROW
BEGIN
    DECLARE v_station_id INT;
    
    IF OLD.end_time IS NULL AND NEW.end_time IS NOT NULL THEN
        SELECT station_id INTO v_station_id FROM PORTS WHERE port_id = NEW.port_id;
        
        UPDATE Station_Analytics 
        SET active_sessions = GREATEST(active_sessions - 1, 0),
            load_percentage = CASE WHEN total_ports > 0 THEN (GREATEST(active_sessions - 1, 0) / total_ports) * 100 ELSE 0 END
        WHERE station_id = v_station_id;
    END IF;
END //

DROP TRIGGER IF EXISTS after_port_update_trigger //
CREATE TRIGGER after_port_update_trigger
AFTER UPDATE ON PORTS
FOR EACH ROW
BEGIN
    DECLARE offline_count INT;
    
    IF NEW.status = 'Maintenance' OR NEW.status = 'offline' THEN
        -- Insert a maintenance record if it goes offline
        INSERT INTO Maintenance (port_id, issue_type, status)
        VALUES (NEW.port_id, 'Port Offline/Maintenance Detected', 'Pending');
    END IF;
END //

DROP TRIGGER IF EXISTS before_reservation_insert_trigger //
CREATE TRIGGER before_reservation_insert_trigger
BEFORE INSERT ON RESERVATIONS
FOR EACH ROW
BEGIN
    DECLARE recent_count INT;
    
    -- Count reservations by this user in the last 15 minutes
    SELECT COUNT(*) INTO recent_count 
    FROM RESERVATIONS 
    WHERE user_id = NEW.user_id 
    AND start_time > DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 15 MINUTE);
    
    -- If > 3, log fraud alert
    IF recent_count >= 3 THEN
        INSERT INTO Fraud_Alerts (user_id, alert_type)
        VALUES (NEW.user_id, 'High-frequency Reservation Spam');
    END IF;
END //

DROP TRIGGER IF EXISTS after_user_insert_trigger //
CREATE TRIGGER after_user_insert_trigger
AFTER INSERT ON USERS
FOR EACH ROW
BEGIN
    INSERT INTO Carbon_Savings (user_id, total_kwh, co2_saved)
    VALUES (NEW.user_id, 0, 0);
END //

DELIMITER ;

-- 4. Insert Phase 3 Seed Data (12-15 Stations with Ports)
INSERT INTO STATIONS (name, location_address, latitude, longitude, city, is_active)
VALUES 
    -- Chennai (5 stations)
    ('EV-Hub Adyar', '1st Main Rd, Kasturibai Nagar, Adyar', 13.003387, 80.255043, 'Chennai', 1),
    ('EcoCharge Mylapore', 'Luz Church Rd, Mylapore', 13.033486, 80.266296, 'Chennai', 1),
    ('ChargePoint Tiruvanmiyur', 'LB Road, Thiruvanmiyur', 12.9860, 80.2603, 'Chennai', 1),
    ('VoltNet OMR Toll', 'Rajiv Gandhi Salai, Perungudi', 12.9649, 80.2458, 'Chennai', 1),
    ('RapidCharge Nungambakkam', 'College Rd, Nungambakkam', 13.0630, 80.2464, 'Chennai', 1),
    
    -- Bangalore (5 stations)
    ('TechPark Charge', 'Manyata Tech Park, Hebbal', 13.0454, 77.6206, 'Bangalore', 1),
    ('Koramangala EV Hub', '80 Feet Rd, 4th Block, Koramangala', 12.9345, 77.6266, 'Bangalore', 1),
    ('EcoCharge JP Nagar', '15th Cross, 6th Phase, JP Nagar', 12.9063, 77.5857, 'Bangalore', 1),
    ('VoltNet MG Road', 'MG Road Metro Station', 12.9756, 77.6063, 'Bangalore', 1),
    ('RapidCharge Whitefield', 'ITPL Main Rd, Whitefield', 12.9785, 77.7289, 'Bangalore', 1),
    
    -- Hyderabad (5 stations)
    ('Gachibowli EV Park', 'Financial District, Gachibowli', 17.4401, 78.3489, 'Hyderabad', 1),
    ('Hitec City Hub', 'Mindspace Junction, HITEC City', 17.4435, 78.3800, 'Hyderabad', 1),
    ('EcoCharge Jubilee Hills', 'Road No. 36, Jubilee Hills', 17.4326, 78.4071, 'Hyderabad', 1),
    ('VoltNet Banjara', 'Road No. 2, Banjara Hills', 17.4172, 78.4385, 'Hyderabad', 1),
    ('RapidCharge Secunderabad', 'SD Road, Secunderabad', 17.4399, 78.4983, 'Hyderabad', 1);

-- Insert ports for recently added stations
-- Create a temporary stored procedure to loop over the newly inserted stations
DELIMITER //
DROP PROCEDURE IF EXISTS seed_ports_for_stations //
CREATE PROCEDURE seed_ports_for_stations()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE cur_station_id INT;
    DECLARE cur_station CURSOR FOR 
        SELECT station_id FROM STATIONS ORDER BY station_id DESC LIMIT 15;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    OPEN cur_station;

    read_loop: LOOP
        FETCH cur_station INTO cur_station_id;
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        -- Insert Station_Analytics and Ranking row so triggers don't fail
        INSERT IGNORE INTO Station_Analytics (station_id, total_ports) VALUES (cur_station_id, 3);
        INSERT IGNORE INTO Station_Ranking (station_id) VALUES (cur_station_id);

        -- Add 3 ports for each station
        INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES 
        (cur_station_id, 'CCS', 150.0, 'Available'),
        (cur_station_id, 'Type 2', 22.0, 'Occupied'),
        (cur_station_id, 'CHAdeMO', 50.0, 'Available');
    END LOOP;

    CLOSE cur_station;
END //
DELIMITER ;

CALL seed_ports_for_stations();
DROP PROCEDURE IF EXISTS seed_ports_for_stations;
