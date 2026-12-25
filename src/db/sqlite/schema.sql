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
)
