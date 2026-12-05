import express from 'express';
import pool from '../db.js';
import RatingCalc from '../utils/RatingCalc.js';

const router = express.Router();

// POST /api/submitvote accepts { winnerId, loserId } and records the result.
router.post('/', async (req, res) => {
    const { winnerId, loserId } = req.body ?? {};
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
        typeof winnerId !== 'string' ||
        typeof loserId !== 'string' ||
        !uuidPattern.test(winnerId) ||
        !uuidPattern.test(loserId) ||
        winnerId.toLowerCase() === loserId.toLowerCase()
    ) {
        return res.status(400).json({ error: 'Provide distinct, valid winnerId and loserId UUIDs.' });
    }

    const normalizedWinnerId = winnerId.toLowerCase();
    const normalizedLoserId = loserId.toLowerCase();
    let client;
    let trxRunning = false;

    try {
        client = await pool.connect();
        await client.query('BEGIN');
        trxRunning = true;

        // Serialize votes so the global high-score and active reign cannot race.
        await client.query('SELECT pg_advisory_xact_lock(9071206)');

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
        const maxRatingResult = await client.query('SELECT MAX(rating) AS current_max FROM food');
        const currentMaxRating = maxRatingResult.rows[0].current_max;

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

        if (newWinnerRating > currentMaxRating) {
            const reigningFood = await client.query(`
                SELECT food_id
                FROM royal_lineage
                WHERE end_timestamp IS NULL
                FOR UPDATE
            `);

            if (reigningFood.rows[0]?.food_id !== normalizedWinnerId) {
                const timestampResult = await client.query(
                    'SELECT clock_timestamp() AS transition_time',
                );
                const transitionTime = timestampResult.rows[0].transition_time;

                await client.query(`
                    UPDATE royal_lineage
                    SET end_timestamp = $1
                    WHERE end_timestamp IS NULL
                `, [transitionTime]);
                await client.query(`
                    INSERT INTO royal_lineage (food_id, start_timestamp)
                    VALUES ($1, $2)
                `, [normalizedWinnerId, transitionTime]);
            }
        }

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