-- EV Charging System - MySQL Database Initialization Script

-- 1. Create database if not exists and use it
CREATE DATABASE IF NOT EXISTS ev_charging_db;
USE ev_charging_db;

-- 2. Drop existing tables for clean re-run
DROP TABLE IF EXISTS PAYMENTS;
DROP TABLE IF EXISTS CHARGING_SESSIONS;
DROP TABLE IF EXISTS RESERVATIONS;
DROP TABLE IF EXISTS MAINTENANCE_LOGS;
DROP TABLE IF EXISTS REVIEWS;
DROP TABLE IF EXISTS PORTS;
DROP TABLE IF EXISTS STATIONS;
DROP TABLE IF EXISTS VEHICLES;
DROP TABLE IF EXISTS USERS;

-- 3. Create Tables
CREATE TABLE USERS (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Customer') DEFAULT 'Customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE VEHICLES (
    vehicle_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    license_plate VARCHAR(20) UNIQUE NOT NULL,
    make_model VARCHAR(100) NOT NULL,
    battery_capacity_kwh DECIMAL(5,2) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE
);

CREATE TABLE STATIONS (
    station_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location_address VARCHAR(255) NOT NULL,
    latitude DECIMAL(10,6) NOT NULL,
    longitude DECIMAL(10,6) NOT NULL,
    is_active TINYINT(1) DEFAULT 1
);

CREATE TABLE PORTS (
    port_id INT AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    port_type ENUM('Type 2', 'CCS', 'CHAdeMO') NOT NULL,
    kw_power DECIMAL(5,2) NOT NULL,
    status ENUM('Available', 'Occupied', 'Maintenance') DEFAULT 'Available',
    FOREIGN KEY (station_id) REFERENCES STATIONS(station_id) ON DELETE CASCADE
);

CREATE TABLE RESERVATIONS (
    reservation_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    port_id INT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    status ENUM('Active', 'Cancelled', 'Completed') DEFAULT 'Active',
    FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE,
    FOREIGN KEY (port_id) REFERENCES PORTS(port_id) ON DELETE CASCADE,
    CHECK (end_time > start_time)
);

CREATE TABLE CHARGING_SESSIONS (
    session_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    port_id INT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    energy_consumed_kwh DECIMAL(8,2) DEFAULT 0,
    total_cost DECIMAL(8,2) DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE,
    FOREIGN KEY (port_id) REFERENCES PORTS(port_id) ON DELETE CASCADE
);

CREATE TABLE PAYMENTS (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    session_id INT UNIQUE NOT NULL,
    amount DECIMAL(8,2) NOT NULL,
    payment_method ENUM('Credit Card', 'Wallet', 'Debit Card') DEFAULT 'Credit Card',
    status ENUM('Pending', 'Completed', 'Failed') DEFAULT 'Pending',
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES CHARGING_SESSIONS(session_id) ON DELETE CASCADE
);

CREATE TABLE REVIEWS (
    review_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    station_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comments TEXT,
    review_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE,
    FOREIGN KEY (station_id) REFERENCES STATIONS(station_id) ON DELETE CASCADE
);

CREATE TABLE MAINTENANCE_LOGS (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    issue_description TEXT NOT NULL,
    reported_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_date DATETIME,
    FOREIGN KEY (station_id) REFERENCES STATIONS(station_id) ON DELETE CASCADE
);

-- 4. Insert Sample Data
-- Add Admin and Customer
INSERT INTO USERS (full_name, email, phone, password_hash, role) 
VALUES ('System Admin', 'admin@evcharge.com', '1234567890', '$2b$10$xyz_hashed_admin', 'Admin');

INSERT INTO USERS (full_name, email, phone, password_hash, role) 
VALUES ('John Doe', 'john@example.com', '0987654321', '$2b$10$xyz_hashed_customer', 'Customer');

-- Add Vehicle for John
INSERT INTO VEHICLES (user_id, license_plate, make_model, battery_capacity_kwh) 
VALUES (2, 'EV-1234', 'Tesla Model 3', 75.0);

-- Add Stations
INSERT INTO STATIONS (name, location_address, latitude, longitude) 
VALUES ('Downtown Hub', '123 Main St, City Center', 40.7128, -74.0060);

INSERT INTO STATIONS (name, location_address, latitude, longitude) 
VALUES ('Highway Stop Alpha', 'Exit 42, Interstate 5', 40.7300, -74.0200);

-- Add Ports
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (1, 'CCS', 150.0, 'Available');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (1, 'Type 2', 22.0, 'Occupied');
INSERT INTO PORTS (station_id, port_type, kw_power, status) VALUES (2, 'CHAdeMO', 50.0, 'Available');
