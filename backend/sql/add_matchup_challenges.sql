BEGIN;

CREATE TABLE IF NOT EXISTS matchup_challenges (
    token_hash CHAR(64) PRIMARY KEY,
    food_a_id UUID NOT NULL REFERENCES food(food_id) ON DELETE CASCADE,
    food_b_id UUID NOT NULL REFERENCES food(food_id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    CHECK(food_a_id <> food_b_id)
);

CREATE INDEX IF NOT EXISTS matchup_challenges_expiry
ON matchup_challenges(expires_at);

COMMIT;
