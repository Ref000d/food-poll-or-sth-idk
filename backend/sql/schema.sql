
CREATE TABLE food (
    food_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    food_name VARCHAR(255) UNIQUE NOT NULL,
    food_desc TEXT,
    img_url TEXT,
    wins INT NOT NULL DEFAULT 0,
    losses INT NOT NULL DEFAULT 0,
    rating INT NOT NULL DEFAULT 800
);

CREATE TABLE royal_lineage (
    food_id UUID references food(food_id) ON DELETE CASCADE,
    start_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_timestamp TIMESTAMPTZ,
    PRIMARY KEY (food_id, start_timestamp),
    CHECK(end_timestamp IS NULL OR end_timestamp > start_timestamp)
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

CREATE UNIQUE INDEX one_ruling_monarch
ON royal_lineage ((true))
WHERE end_timestamp IS NULL;

CREATE INDEX ranking ON food(rating DESC, wins DESC, losses ASC, food_name ASC);
CREATE INDEX matchup_winner ON matchups(winner_id, matchup_time DESC);
CREATE INDEX matchup_loser ON matchups(loser_id, matchup_time DESC);