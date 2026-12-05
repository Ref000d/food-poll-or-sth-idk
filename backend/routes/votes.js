import express from 'express';
import pool from '../db.js';
import RatingCalc from '../utils/RatingCalc.js';

const router = express.Router();

// POST /api/votes accepts { winnerId, loserId } and records the result.
router.post('/', async (req, res) => {
    const { winnerId, loserId } = req.body ?? {};

    if (winnerId.toLowerCase() === loserId.toLowerCase()) {
        return res.status(400).json({ error: 'Provide distinct, valid winnerId and loserId UUIDs.' });
    }

    let client;
    let trxRunning = false;

    try {
        client = await pool.connect();
        await client.query('BEGIN');
        trxRunning = true;

        const winnerResult = await client.query(`
            SELECT rating
            FROM food
            WHERE food_id = $1
            FOR UPDATE
        `, [winnerId])
        const loserResult = await client.query(`
            SELECT rating
            FROM food
            WHERE food_id = $1
            FOR UPDATE
        `, [loserId]);

        const winnerRating = winnerResult.rows[0].rating;
        const loserRating = loserResult.rows[0].rating;

        const { newWinnerRating, newLoserRating } = RatingCalc({winnerRating,loserRating});

        await client.query(`
            UPDATE food
            SET wins = wins + 1, rating = $1
            WHERE food_id = $2;
        `, [newWinnerRating, winnerId]);
        await client.query(`
            UPDATE food
            SET losses = losses + 1, rating = $1
            WHERE food_id = $2;
        `, [newLoserRating, loserId]);
        await client.query(`
            INSERT INTO matchups
            (winner_id, loser_id, winner_rating_after, loser_rating_after)
            VALUES ($1, $2, $3, $4);
        `, [winnerId, loserId, newWinnerRating, newLoserRating]);
        await client.query('COMMIT');
        trxRunning = false;

        res.status(200).json({ message: 'Matchup recorded successfully' });
    } catch (err) {
        console.error('Failed to record vote:', err);
        if (client && trxRunning) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error('Failed to roll back vote transaction:', rollbackError);
            }
        }
        res.status(500).json({ message: 'Internal server error' });
    } finally {
        client?.release();
    }
});

export default router;