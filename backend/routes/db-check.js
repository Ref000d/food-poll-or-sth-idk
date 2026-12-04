import pool from '../db.js';
import express from 'express';

const router = express.Router();


// GET /api/db-check
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({
            status: 'success',
            message: 'Database connection is working!',
            timestamp: result.rows[0].now
        });
    } catch (error) {
        console.error('Database connection error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Database connection failed.',
            error: error.message
        });
    }
});

export default router;