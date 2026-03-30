-- Use DB
USE ev_charging_db;

-- 3. Extend CHARGING_SESSIONS
ALTER TABLE CHARGING_SESSIONS ADD COLUMN reservation_id INT;
ALTER TABLE CHARGING_SESSIONS ADD FOREIGN KEY (reservation_id) REFERENCES RESERVATIONS(reservation_id) ON DELETE SET NULL;
ALTER TABLE CHARGING_SESSIONS ADD COLUMN duration_minutes INT;

-- 4. Seed Data (13 new stations)
-- Insert Indian Stations
INSERT INTO STATIONS (name, location_address, city, latitude, longitude, is_active, total_ports, operator, status) VALUES
('Zeon Charging Express', 'Express Avenue Mall', 'Chennai', 13.0569, 80.2625, 1, 4, 'Zeon Charging', 'active'),
('Tata Power EZ', 'Phoenix Marketcity', 'Chennai', 12.9915, 80.2166, 1, 6, 'Tata Power', 'active'),
('Ather Grid Anna Nagar', 'Anna Nagar Roundtana', 'Chennai', 13.0850, 80.2101, 1, 3, 'Ather', 'active'),
('ChargeZone OMR', 'OMR Food Street', 'Chennai', 12.9229, 80.2300, 1, 5, 'ChargeZone', 'active'),
('Shell Recharge Indiranagar', '100ft Road', 'Bangalore', 12.9784, 77.6408, 1, 4, 'Shell', 'active'),
('Tata Power Electronic City', 'Phase 1', 'Bangalore', 12.8452, 77.6602, 1, 8, 'Tata Power', 'active'),
('Jio-bp Kormangala', 'Kormangala 5th Block', 'Bangalore', 12.9352, 77.6245, 1, 5, 'Jio-bp', 'active'),
('Statiq Whitefield', 'ITPB', 'Bangalore', 12.9856, 77.7423, 1, 6, 'Statiq', 'active'),
('Zeon Madiwala', 'Madiwala Lake Road', 'Bangalore', 12.9119, 77.6171, 1, 3, 'Zeon Charging', 'active'),
('Tata Power HITEC City', 'Cyber Towers', 'Hyderabad', 17.4504, 78.3789, 1, 6, 'Tata Power', 'active'),
('ChargeZone Gachibowli', 'Gachibowli Stadium', 'Hyderabad', 17.4455, 78.3466, 1, 4, 'ChargeZone', 'active'),
('Statiq Jubilee Hills', 'Road No 36', 'Hyderabad', 17.4300, 78.4060, 1, 5, 'Statiq', 'active'),
('Ather Grid Banjara', 'Banjara Hills Rd 12', 'Hyderabad', 17.4087, 78.4443, 1, 2, 'Ather', 'active');

-- Add multiple ports for each new station
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (3, 'CCS', 50.0, 'Available'), (3, 'Type 2', 22.0, 'Available'), (3, 'CCS', 50.0, 'Occupied'), (3, 'CHAdeMO', 50.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (4, 'CCS', 100.0, 'Available'), (4, 'CCS', 100.0, 'Available'), (4, 'Type 2', 22.0, 'Available'), (4, 'Type 2', 22.0, 'Available'), (4, 'CHAdeMO', 50.0, 'Available'), (4, 'CHAdeMO', 50.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (5, 'Type 2', 11.0, 'Available'), (5, 'Type 2', 11.0, 'Available'), (5, 'Type 2', 22.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (6, 'CCS', 120.0, 'Available'), (6, 'CCS', 120.0, 'Occupied'), (6, 'CCS', 60.0, 'Available'), (6, 'CHAdeMO', 60.0, 'Available'), (6, 'Type 2', 22.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (7, 'CCS', 150.0, 'Available'), (7, 'CCS', 150.0, 'Available'), (7, 'CHAdeMO', 50.0, 'Occupied'), (7, 'Type 2', 22.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (8, 'CCS', 100.0, 'Available'), (8, 'CCS', 100.0, 'Available'), (8, 'CCS', 50.0, 'Available'), (8, 'CCS', 50.0, 'Available'), (8, 'Type 2', 22.0, 'Available'), (8, 'Type 2', 22.0, 'Available'), (8, 'CHAdeMO', 50.0, 'Available'), (8, 'CHAdeMO', 50.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (9, 'CCS', 150.0, 'Occupied'), (9, 'CCS', 150.0, 'Available'), (9, 'CCS', 50.0, 'Available'), (9, 'Type 2', 22.0, 'Available'), (9, 'CHAdeMO', 50.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (10, 'CCS', 120.0, 'Available'), (10, 'CCS', 120.0, 'Available'), (10, 'CCS', 60.0, 'Available'), (10, 'CCS', 60.0, 'Occupied'), (10, 'Type 2', 22.0, 'Available'), (10, 'CHAdeMO', 50.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (11, 'CCS', 50.0, 'Available'), (11, 'Type 2', 22.0, 'Available'), (11, 'CHAdeMO', 50.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (12, 'CCS', 150.0, 'Available'), (12, 'CCS', 150.0, 'Occupied'), (12, 'CCS', 50.0, 'Available'), (12, 'CCS', 50.0, 'Available'), (12, 'Type 2', 22.0, 'Available'), (12, 'CHAdeMO', 50.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (13, 'CCS', 120.0, 'Available'), (13, 'CCS', 120.0, 'Available'), (13, 'Type 2', 22.0, 'Occupied'), (13, 'CHAdeMO', 50.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (14, 'CCS', 100.0, 'Available'), (14, 'CCS', 100.0, 'Available'), (14, 'CCS', 50.0, 'Available'), (14, 'Type 2', 22.0, 'Available'), (14, 'CHAdeMO', 50.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (15, 'Type 2', 22.0, 'Available'), (15, 'Type 2', 22.0, 'Available');

