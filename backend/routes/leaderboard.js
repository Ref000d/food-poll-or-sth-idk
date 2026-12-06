// handles GET /api/leaderboard and sends stuff

import express from 'express';
import pool from '../db.js';
import 'dotenv/config';

const router = express.Router();

// GET /api/leaderboard
router.get('/', async (req, res) => {
    try {
        const ranking = await pool.query(`
            SELECT food_id, food_name, wins, losses, wins + losses AS matchups, rating
            FROM food
            ORDER BY rating DESC, wins DESC, losses ASC, food_name ASC
        `);
        const voteCount = await pool.query(`
            SELECT COUNT(*) AS count FROM matchups
        `);
        
        res.json({
            ranking: ranking.rows,
            totalVotes: voteCount.rows,
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Internal server error' });
    }
})

router.get('/:foodId', async (req, res) => {
    const { foodId } = req.params;
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidPattern.test(foodId)) {
        return res.status(400).json({ error: 'Provide a valid food ID.' });
    }

    try {
        const foodResult = await pool.query(`
            SELECT food_id, food_name, food_desc, img_url, wins, losses,
                   wins + losses AS matchups, rating
            FROM food
            WHERE food_id = $1
        `, [foodId]);

        if (foodResult.rows.length === 0) {
            return res.status(404).json({ error: 'Food was not found.' });
        }

        const historyResult = await pool.query(`
            SELECT
                matchup.id AS matchup_id,
                matchup.matchup_time,
                CASE
                    WHEN matchup.winner_id = $1 THEN matchup.winner_rating_after
                    ELSE matchup.loser_rating_after
                END AS rating,
                CASE
                    WHEN matchup.winner_id = $1 THEN 'win'
                    ELSE 'loss'
                END AS result,
                opponent.food_name AS opponent_name
            FROM matchups AS matchup
            JOIN food AS opponent
                ON opponent.food_id = CASE
                    WHEN matchup.winner_id = $1 THEN matchup.loser_id
                    ELSE matchup.winner_id
                END
            WHERE matchup.winner_id = $1 OR matchup.loser_id = $1
            ORDER BY matchup.matchup_time ASC, matchup.id ASC
        `, [foodId]);

        const nemesisResult = await pool.query(`
            SELECT
                opponent.food_id,
                opponent.food_name,
                opponent.img_url,
                opponent.rating,
                COUNT(*) AS matchups,
                COUNT(*) FILTER (WHERE matchup.winner_id = $1) AS wins,
                COUNT(*) FILTER (WHERE matchup.loser_id = $1) AS losses,
                ABS(opponent.rating - selected.rating) AS rating_gap
            FROM matchups AS matchup
            JOIN food AS selected ON selected.food_id = $1
            JOIN food AS opponent
                ON opponent.food_id = CASE
                    WHEN matchup.winner_id = $1 THEN matchup.loser_id
                    ELSE matchup.winner_id
                END
            WHERE matchup.winner_id = $1 OR matchup.loser_id = $1
            GROUP BY opponent.food_id, opponent.food_name, opponent.img_url,
                     opponent.rating, selected.rating
            ORDER BY COUNT(*) DESC,
                     ABS(opponent.rating - selected.rating) ASC,
                     opponent.food_name ASC
            LIMIT 1
        `, [foodId]);

        res.json({
            food: foodResult.rows[0],
            history: historyResult.rows,
            archNemesis: nemesisResult.rows[0] ?? null,
        });
    } catch (err) {
        console.error('Failed to load food details:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
