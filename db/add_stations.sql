-- Add more stations
INSERT INTO STATIONS (name, location_address, latitude, longitude) 
VALUES ('City Center Mall Parking', '456 Shopping Blvd, Level 1', 40.7135, -74.0040);

INSERT INTO STATIONS (name, location_address, latitude, longitude) 
VALUES ('International Airport Terminal 2', 'Airport Road, Arrivals', 40.6413, -73.7781);

INSERT INTO STATIONS (name, location_address, latitude, longitude) 
VALUES ('Silicon Valley Tech Park', '789 Innovation Drive', 37.3875, -122.0575);

-- Add ports for these stations
-- Assuming the newly inserted stations get IDs 3, 4, 5 (after Downtown Hub=1, Highway Stop=2)
-- City Center Mall
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (3, 'CCS', 100.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (3, 'CCS', 100.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (3, 'Type 2', 11.0, 'Available');

-- Airport
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (4, 'CCS', 250.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (4, 'CCS', 250.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (4, 'CHAdeMO', 50.0, 'Available');

-- Tech Park
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (5, 'Type 2', 22.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (5, 'Type 2', 22.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (5, 'Type 2', 22.0, 'Occupied');
