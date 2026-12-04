// idk man, claude told me to do this, so here we are

import express from 'express';
import 'dotenv/config';

const app = express();

app.use(express.json());

// bad pun
const waiter = express.Router();

// GET request to the root route
waiter.get('/', (req, res) => {
    res.json({
        status: 'alive',
        uptime: process.uptime(), // seconds actually
        timestamp: new Date().toISOString()
    });
});

export default waiter;
