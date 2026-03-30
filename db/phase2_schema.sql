-- Phase 2 Database Extensions: Vehicles and Favorites

-- 1. Create Vehicles Table
CREATE TABLE IF NOT EXISTS VEHICLES (
  vehicle_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  vehicle_model VARCHAR(100) NOT NULL,
  battery_capacity DECIMAL(5, 2) NOT NULL, -- Capacity in kWh
  license_plate VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE
);

-- 2. Create Favorites Table
CREATE TABLE IF NOT EXISTS FAVORITES (
  favorite_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  station_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE,
  FOREIGN KEY (station_id) REFERENCES STATIONS(station_id) ON DELETE CASCADE,
  UNIQUE(user_id, station_id) -- A user can favorite a station only once
);

-- 3. Update Charging Ports Table to Ensure Status supports available / busy / offline
-- Modifying the ENUM column if it exists or ensuring the VARCHAR limit is correct
ALTER TABLE PORTS
MODIFY COLUMN status VARCHAR(20) DEFAULT 'available';

-- 4. Insert 12 Realistic Stations in Chennai, Bangalore, Hyderabad
INSERT INTO STATIONS (name, location_address, latitude, longitude, city, operator, is_active, status)
VALUES 
-- Bangalore (4 stations)
('VoltCharge Koramangala', '1st Block, Koramangala, Bangalore', 12.927923, 77.627108, 'Bangalore', 'VoltCharge Network', 1, 'active'),
('Tata Power Indiranagar', '100ft Road, Indiranagar, Bangalore', 12.971598, 77.641151, 'Bangalore', 'Tata Power EZ Charge', 1, 'active'),
('Zeon Whitefield', 'ITPL Main Road, Whitefield, Bangalore', 12.9698, 77.7499, 'Bangalore', 'Zeon Charging', 1, 'active'),
('Ather Grid Jayanagar', '4th Block, Jayanagar, Bangalore', 12.925007, 77.593803, 'Bangalore', 'Ather Grid', 1, 'active'),

-- Chennai (4 stations)
('Relux T-Nagar', 'Pondy Bazaar, T. Nagar, Chennai', 13.040286, 80.233691, 'Chennai', 'Relux Electric', 1, 'active'),
('Tata Power OMR', 'Old Mahabalipuram Road, Chennai', 12.9038, 80.2260, 'Chennai', 'Tata Power EZ Charge', 1, 'active'),
('Zeon Guindy', 'Guindy Industrial Estate, Chennai', 13.0067, 80.2206, 'Chennai', 'Zeon Charging', 1, 'active'),
('VoltCharge Velachery', '100 Feet Bypass Road, Velachery, Chennai', 12.9815, 80.2180, 'Chennai', 'VoltCharge Network', 1, 'active'),

-- Hyderabad (4 stations)
('Tata Power HITEC City', 'Cyber Towers, HITEC City, Hyderabad', 17.4504, 78.3808, 'Hyderabad', 'Tata Power EZ Charge', 1, 'active'),
('Zeon Jubilee Hills', 'Road No. 36, Jubilee Hills, Hyderabad', 17.4326, 78.4071, 'Hyderabad', 'Zeon Charging', 1, 'active'),
('VoltCharge Gachibowli', 'Financial District, Gachibowli, Hyderabad', 17.4400, 78.3489, 'Hyderabad', 'VoltCharge Network', 1, 'active'),
('Relux Secunderabad', 'Sardar Patel Road, Secunderabad', 17.4399, 78.4983, 'Hyderabad', 'Relux Electric', 1, 'active');

-- 5. Insert charging ports for these 12 stations (station IDs 11 to 22 assuming 1-10 were existing)
-- We will dynamically select the last 12 inserted stations using a temporary mechanism:
-- NOTE: In a fresh schema run, these IDs are deterministic, but here we insert generic ports
INSERT INTO PORTS (station_id, port_type, kw_power, status)
SELECT station_id, 'CCS', 50.0, 'available' FROM STATIONS WHERE city IN ('Bangalore', 'Chennai', 'Hyderabad') AND operator != 'Zeon Charging';

INSERT INTO PORTS (station_id, port_type, kw_power, status)
SELECT station_id, 'Type 2', 22.0, 'available' FROM STATIONS WHERE city IN ('Bangalore', 'Chennai', 'Hyderabad');

INSERT INTO PORTS (station_id, port_type, kw_power, status)
SELECT station_id, 'CCS', 150.0, 'busy' FROM STATIONS WHERE city IN ('Bangalore', 'Chennai', 'Hyderabad') AND operator = 'Zeon Charging';

INSERT INTO PORTS (station_id, port_type, kw_power, status)
SELECT station_id, 'CHAdeMO', 50.0, 'offline' FROM STATIONS WHERE city IN ('Bangalore', 'Chennai', 'Hyderabad') LIMIT 3;
