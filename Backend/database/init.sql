-- Enable PostGIS for spatial queries [cite: 23]
CREATE EXTENSION IF NOT EXISTS postgis;

-- Players Table [cite: 141]
CREATE TABLE players (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    level INT DEFAULT 1,
    xp INT DEFAULT 0
);

-- Creature Species (The "Pokedex") [cite: 142]
CREATE TABLE creature_species (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    rarity VARCHAR(20), -- 'Common', 'Rare', 'Legendary'
    base_stats JSONB NOT NULL -- { "attack": 10, "defense": 5, "hp": 20 }
);

-- Spawns (Active creatures on the map) [cite: 144]
-- Uses GEOGRAPHY for GPS coordinates (SRID 4326)
CREATE TABLE spawns (
    id SERIAL PRIMARY KEY,
    species_id INT REFERENCES creature_species(id),
    location GEOGRAPHY(POINT, 4326), 
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP
);

-- Player's Captured Creatures [cite: 143]
CREATE TABLE creature_instances (
    id SERIAL PRIMARY KEY,
    owner_id INT REFERENCES players(id),
    species_id INT REFERENCES creature_species(id),
    cp INT, -- Combat Power
    stats JSONB -- Individual Values (IVs)
);

-- Initial Data Seed
INSERT INTO creature_species (name, rarity, base_stats) VALUES 
('StanisLizard', 'Common', '{"attack": 10, "defense": 5, "hp": 50}'),
('CodeCrusher', 'Rare', '{"attack": 25, "defense": 10, "hp": 80}');