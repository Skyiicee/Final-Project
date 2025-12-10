import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

// Connect to the database defined in .env
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    password: process.env.DB_PASSWORD || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'campusquest', 
});

const seedData = async () => {
    try {
        console.log('🌱 Starting Seed with Starter Creature...');

        // 1. Reset Schema
        await pool.query(`
            DROP TABLE IF EXISTS creature_instances CASCADE;
            DROP TABLE IF EXISTS spawns CASCADE;
            DROP TABLE IF EXISTS creature_species CASCADE;
            DROP TABLE IF EXISTS players CASCADE;
        `);

        // 2. Create Tables
        await pool.query(`
            CREATE TABLE players (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                level INT DEFAULT 1,
                xp INT DEFAULT 0
            );

            CREATE TABLE creature_species (
                id SERIAL PRIMARY KEY,
                name VARCHAR(50) UNIQUE NOT NULL,
                rarity VARCHAR(20),
                base_stats JSONB NOT NULL
            );

            CREATE TABLE spawns (
                id SERIAL PRIMARY KEY,
                species_id INT REFERENCES creature_species(id),
                lat DOUBLE PRECISION NOT NULL,
                lng DOUBLE PRECISION NOT NULL,
                start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                end_time TIMESTAMP
            );

            CREATE TABLE creature_instances (
                id SERIAL PRIMARY KEY,
                owner_id INT REFERENCES players(id),
                species_id INT REFERENCES creature_species(id),
                cp INT,
                stats JSONB
            );
        `);

        // 3. Insert Species
        const speciesRes = await pool.query(`
            INSERT INTO creature_species (name, rarity, base_stats) VALUES 
            ('StanisLizard', 'Common', '{"attack": 15, "defense": 10, "hp": 100}'),
            ('CodeCrusher', 'Rare', '{"attack": 25, "defense": 5, "hp": 80}'),
            ('ThesisTitan', 'Legendary', '{"attack": 90, "defense": 80, "hp": 500}')
            RETURNING *;
        `);

        // 4. Create User
        const hash = await bcrypt.hash('password123', 10);
        const userRes = await pool.query(`
            INSERT INTO players (username, email, password_hash)
            VALUES ($1, $2, $3)
            RETURNING id
        `, ['testuser', 'test@csustan.edu', hash]);
        const userId = userRes.rows[0].id;

        // 5. GIVE STARTER CREATURE (Important for Battle)
        await pool.query(`
            INSERT INTO creature_instances (owner_id, species_id, cp, stats)
            VALUES ($1, $2, $3, $4)
        `, [userId, speciesRes.rows[0].id, 100, '{"iv": 15}']); // Gives a StanisLizard

        // 6. Create Spawns
        if (speciesRes.rows.length > 0) {
            await pool.query(`
                INSERT INTO spawns (species_id, lat, lng, end_time)
                VALUES 
                ($1, 37.52, -120.85, NOW() + interval '24 hours'),
                ($2, 37.521, -120.851, NOW() + interval '24 hours')
            `, [speciesRes.rows[1].id, speciesRes.rows[2].id]);
        }

        console.log('✅ Seeding Complete! User has a starter.');

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await pool.end();
    }
};

seedData();