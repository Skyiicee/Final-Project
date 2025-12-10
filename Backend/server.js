const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// --- AUTH ROUTES ---
app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const hash = await bcrypt.hash(password, 10);
        const result = await pool.query(
            'INSERT INTO players (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, level',
            [username, email, hash]
        );
        const user = result.rows[0];
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'secret');
        res.json({ token, user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const result = await pool.query('SELECT * FROM players WHERE email = $1', [email]);
        if (result.rows.length === 0) return res.status(400).json({ error: 'User not found' });

        const user = result.rows[0];
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(400).json({ error: 'Invalid password' });

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'secret');
        res.json({ token, user: { id: user.id, username: user.username, level: user.level } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Login error' });
    }
});

// --- GAME ROUTES ---

// 1. Get Spawns (UPDATED: Returns base_stats for battle)
app.get('/api/spawns', async (req, res) => {
    try {
        const query = `
            SELECT s.id, cs.name, cs.rarity, cs.base_stats, s.lat, s.lng 
            FROM spawns s
            JOIN creature_species cs ON s.species_id = cs.id
            WHERE s.end_time > NOW()
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error fetching spawns' });
    }
});

// 2. Create Spawn
app.post('/api/spawn', async (req, res) => {
    const { lat, lng } = req.body;
    try {
        const speciesId = Math.floor(Math.random() * 3) + 1; 
        const query = `
            INSERT INTO spawns (species_id, lat, lng, end_time)
            VALUES ($1, $2, $3, NOW() + interval '15 minutes')
            RETURNING id
        `;
        await pool.query(query, [speciesId, lat, lng]);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Spawn failed' });
    }
});

// 3. Capture Creature
app.post('/api/capture', async (req, res) => {
    const { playerId, spawnId } = req.body;
    try {
        const spawnRes = await pool.query('SELECT * FROM spawns WHERE id = $1', [spawnId]);
        if (spawnRes.rows.length === 0) return res.status(404).json({error: "Creature despawned"});
        
        const speciesId = spawnRes.rows[0].species_id;
        
        // Always succeed if called from Battle (Battle logic handles the difficulty)
        await pool.query(
            'INSERT INTO creature_instances (owner_id, species_id, cp, stats) VALUES ($1, $2, $3, $4)',
            [playerId, speciesId, Math.floor(Math.random() * 500) + 10, '{"iv": 10}']
        );
        await pool.query('DELETE FROM spawns WHERE id = $1', [spawnId]);
        res.json({ success: true, message: "Creature Captured!" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Capture error' });
    }
});

// 4. Inventory
app.get('/api/inventory/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const query = `
            SELECT ci.id, ci.cp, ci.stats, cs.name, cs.rarity, cs.base_stats
            FROM creature_instances ci
            JOIN creature_species cs ON ci.species_id = cs.id
            WHERE ci.owner_id = $1
        `;
        const result = await pool.query(query, [userId]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Database error fetching inventory' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));