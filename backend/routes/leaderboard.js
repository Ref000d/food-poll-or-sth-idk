// handles GET /api/leaderboard and sends stuff

import express from 'express';
import pool from '../db.js';
import 'dotenv/config';

const router = express.Router();

// GET /api/leaderboard
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT food_id, food_name, img_url, wins, losses, wins + losses AS matchups, rating
            FROM food
            ORDER BY rating DESC, wins DESC, losses ASC, food_name ASC
        `)

        res.json(result.rows);
    }
    catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Internal server error' });
    }
})

export default router;