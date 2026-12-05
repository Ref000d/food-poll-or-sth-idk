// /vote page reqeusts next pair from /api/matchup/next,
// sends next pair


import express from 'express';
import pool from '../db.js';
import 'dotenv/config';

const router = express.Router();

// GET /api/matchup/next
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT food_id, food_name, food_desc, img_url FROM food
            ORDER BY RANDOM()
            LIMIT 2;
        `);

        if (result.rows.length < 2) {
            return res.status(404).json({ error: 'Not enough food items for a matchup.' });
        }

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;