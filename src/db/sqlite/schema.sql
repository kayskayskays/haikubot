CREATE TABLE IF NOT EXISTS syllable_overrides (
    guild_id TEXT NOT NULL,
    word TEXT NOT NULL,
    syllables INTEGER NOT NULL CHECK (syllables > 0),
    PRIMARY KEY (guild_id, word)
);

CREATE TABLE IF NOT EXISTS guild_settings (
    guild_id TEXT PRIMARY KEY NOT NULL,
    channel_id TEXT,
    emoji TEXT
);

CREATE TABLE IF NOT EXISTS user_settings (
    user_id TEXT NOT NULL,
    guild_id TEXT NOT NULL,
    emoji TEXT,
    PRIMARY KEY (guild_id, user_id)
)
