// /vote page reqeusts next pair from /api/matchup/next,
// sends next pair


import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import pool from '../db.js';
import 'dotenv/config';

const router = express.Router();

// GET /api/matchup/next
router.get('/', async (req, res) => {
    try {
        await pool.query(`
            DELETE FROM matchup_challenges
            WHERE expires_at <= clock_timestamp()
        `);

        const result = await pool.query(`
            SELECT food_id, food_name, food_desc, img_url FROM food
            ORDER BY RANDOM()
            LIMIT 2;
        `);

        if (result.rows.length < 2) {
            return res.status(404).json({ error: 'Not enough food items for a matchup.' });
        }

        const token = randomBytes(32).toString('base64url');
        const tokenHash = createHash('sha256').update(token).digest('hex');

        await pool.query(`
            INSERT INTO matchup_challenges (token_hash, food_a_id, food_b_id, expires_at)
            VALUES ($1, $2, $3, clock_timestamp() + INTERVAL '5 minutes')
        `, [tokenHash, result.rows[0].food_id, result.rows[1].food_id]);

        res.json({ foods: result.rows, token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;