
CREATE TABLE food (
    food_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    food_name VARCHAR(255) UNIQUE NOT NULL,
    food_desc TEXT,
    img_url TEXT,
    wins INT NOT NULL DEFAULT 0,
    losses INT NOT NULL DEFAULT 0,
    rating INT NOT NULL DEFAULT 800
);

CREATE TABLE matchup_challenges (
    token_hash CHAR(64) PRIMARY KEY,
    food_a_id UUID NOT NULL REFERENCES food(food_id) ON DELETE CASCADE,
    food_b_id UUID NOT NULL REFERENCES food(food_id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    CHECK(food_a_id <> food_b_id)
);

CREATE TABLE matchups (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    winner_id UUID NOT NULL REFERENCES food(food_id),
    loser_id UUID NOT NULL REFERENCES food(food_id),
    winner_rating_after INT NOT NULL,
    loser_rating_after INT NOT NULL,
    matchup_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK(winner_id <> loser_id)
);

CREATE INDEX ranking ON food(rating DESC, wins DESC, losses ASC, food_name ASC);
CREATE INDEX matchup_challenges_expiry ON matchup_challenges(expires_at);
CREATE INDEX matchup_winner ON matchups(winner_id, matchup_time DESC);
CREATE INDEX matchup_loser ON matchups(loser_id, matchup_time DESC);