DROP TABLE IF EXISTS food;
DROP TABLE IF EXISTS royal_lineage;


CREATE TABLE IF NOT EXISTS food (
    id BIGINT PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    matchups INT NOT NULL DEFAULT 0,
    wins INT NOT NULL DEFAULT 0,
    losses INT NOT NULL DEFAULT 0,
    rating INT NOT NULL DEFAULT 800,
);

CREATE TABLE IF NOT EXISTS royal_lineage (
    id BIGINT references food(id),
    start_timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
    end_timestamp TIMESTAMP,
    PRIMARY KEY (id, start_timestamp)
);