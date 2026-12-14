import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import statusRouter from './routes/status.js';
import dbCheckRouter from './routes/db-check.js';
import matchUpRouter from './routes/matchup.js';
import votesRouter from './routes/votes.js';
import leaderboardRouter from './routes/leaderboard.js';

const PORT = process.env.PORT;

const app = express();

const allowedOrigins = (process.env.FRONTEND_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        callback(null, !origin || allowedOrigins.includes(origin));
    },
}));

app.use(express.json());


// Homemade MIDDLEWARE
// logs the request details in the console for no reason
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();

    // prints the detail (time, type, url) of each request
    console.log(`[${timestamp}] ${req.method} ${req.url}`);

    next();  // passes onto the next middleware
})

// GET request to the root route
app.get('/', (req, res) => {
    res.send('You have no business being here, get out.');
});


app.get('/api', (req, res) => {
    res.send('Hello, world!');
});


// API ROUTES
app.use('/api/status', statusRouter);
app.use('/api/db-check', dbCheckRouter);
app.use('/api/matchup/next', matchUpRouter);
app.use('/api/submitvote', votesRouter);
app.use('/api/leaderboard', leaderboardRouter);


// A universal error handler ig
app.use((err, req, res, next) => {
    console.log(err);
    res.status(500).json({
        status: 'error',
        something: 'went wrong',
        message: err.message
    })
});


// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});





// backend/server.js

// ---------- 1. Imports ----------
// TODO: import dotenv and load it FIRST, before anything reads process.env
//       (hint: "dotenv/config" has a one-line way to do this)
// TODO: import express
// TODO: import cors
// TODO: import pg (hint: Pool is a named export in CJS-style packages,
//       so check how to import it under ES modules)


// ---------- 2. Config ----------
// TODO: read PORT from process.env, with a fallback (e.g. 3001)
// TODO: read DATABASE_URL from process.env
// TODO: fail loudly at startup if DATABASE_URL is missing
//       (better to crash early than get confusing errors later)


// ---------- 3. Database ----------
// TODO: create a single Pool using DATABASE_URL
// TODO: add the ssl option Neon needs if your connection string doesn't cover it
// TODO: (optional) listen for pool errors so one bad connection doesn't crash silently


// ---------- 4. App + middleware ----------
// TODO: create the Express app
// TODO: enable cors (start permissive for dev, restrict to your frontend's origin later)
// TODO: enable JSON body parsing (without it, req.body will be undefined on POSTs)
// NOTE: order matters. Middleware must be registered BEFORE the routes that need it.


// ---------- 5. Routes ----------
// TODO: GET /api/health     -> return a small JSON object (status: ok)
// TODO: GET /api/db-check   -> run SELECT NOW() through the pool, return the result
//                              (wrap in try/catch, return a 500 on failure)

// Later, one at a time, only after the schema exists:
// TODO: GET  /api/pair
// TODO: POST /api/vote
// TODO: GET  /api/leaderboard


// ---------- 6. Error handling ----------
// TODO: add a catch-all handler for unknown routes (404 JSON, not HTML)
// TODO: add an error-handling middleware (look up the 4-argument signature
//       (err, req, res, next) and why Express needs all four)


// ---------- 7. Start ----------
// TODO: app.listen on PORT, and log something useful so you know it started