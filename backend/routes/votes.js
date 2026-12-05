import express from 'express';
import { createHash } from 'node:crypto';
import pool from '../db.js';
import RatingCalc from '../utils/RatingCalc.js';

const router = express.Router();

// POST /api/submitvote accepts { token, winnerId } and records the result.
router.post('/', async (req, res) => {
    const { token, winnerId } = req.body ?? {};
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

    if (
        typeof winnerId !== 'string' ||
        !uuidPattern.test(winnerId) ||
        typeof token !== 'string' ||
        !tokenPattern.test(token)
    ) {
        return res.status(400).json({ error: 'Provide a valid pair token and winnerId UUID.' });
    }

    const normalizedWinnerId = winnerId.toLowerCase();
    const tokenHash = createHash('sha256').update(token).digest('hex');
    let client;
    let trxRunning = false;

    try {
        client = await pool.connect();
        await client.query('BEGIN');
        trxRunning = true;

        // Serialize vote transactions to avoid deadlocks while locking both foods.
        await client.query('SELECT pg_advisory_xact_lock(9071206)');

        const challengeResult = await client.query(`
            DELETE FROM matchup_challenges
            WHERE token_hash = $1
              AND expires_at > clock_timestamp()
            RETURNING food_a_id, food_b_id
        `, [tokenHash]);

        if (challengeResult.rows.length === 0) {
            await client.query('ROLLBACK');
            trxRunning = false;
            return res.status(409).json({ error: 'This pair token is invalid, expired, or already used.' });
        }

        const [foodAId, foodBId] = [
            challengeResult.rows[0].food_a_id.toLowerCase(),
            challengeResult.rows[0].food_b_id.toLowerCase(),
        ];

        if (normalizedWinnerId !== foodAId && normalizedWinnerId !== foodBId) {
            await client.query('ROLLBACK');
            trxRunning = false;
            return res.status(400).json({ error: 'The winner must be one of the foods in this pair.' });
        }

        const normalizedLoserId = normalizedWinnerId === foodAId ? foodBId : foodAId;

        const winnerResult = await client.query(`
            SELECT rating
            FROM food
            WHERE food_id = $1
            FOR UPDATE
        `, [normalizedWinnerId]);
        const loserResult = await client.query(`
            SELECT rating
            FROM food
            WHERE food_id = $1
            FOR UPDATE
        `, [normalizedLoserId]);

        if (winnerResult.rows.length === 0 || loserResult.rows.length === 0) {
            await client.query('ROLLBACK');
            trxRunning = false;
            return res.status(404).json({ error: 'Winner or loser food was not found.' });
        }

        const winnerRating = winnerResult.rows[0].rating;
        const loserRating = loserResult.rows[0].rating;

        const { newWinnerRating, newLoserRating } = RatingCalc({ winnerRating, loserRating });

        await client.query(`
            UPDATE food
            SET wins = wins + 1, rating = $1
            WHERE food_id = $2;
        `, [newWinnerRating, normalizedWinnerId]);
        await client.query(`
            UPDATE food
            SET losses = losses + 1, rating = $1
            WHERE food_id = $2;
        `, [newLoserRating, normalizedLoserId]);
        await client.query(`
            INSERT INTO matchups
            (winner_id, loser_id, winner_rating_after, loser_rating_after)
            VALUES ($1, $2, $3, $4);
        `, [normalizedWinnerId, normalizedLoserId, newWinnerRating, newLoserRating]);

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