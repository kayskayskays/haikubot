import { SyllableOverrides } from '../SyllableOverrides.js';
import {
  GuildSettings,
  GuildSettingsRepository,
} from '../GuildSettingsRepository.js';
import Database from 'better-sqlite3';

export class SqliteClient
  implements SyllableOverrides, GuildSettingsRepository
{
  static open(path: string): Database.Database {
    const db = new Database(path);

    db.exec(`
            CREATE TABLE IF NOT EXISTS syllable_overrides (
                guild_id TEXT NOT NULL,
                word TEXT NOT NULL,
                syllables INTEGER NOT NULL CHECK (syllables > 0),
                PRIMARY KEY (guild_id, word)
            );

            CREATE TABLE IF NOT EXISTS guild_settings (
                guild_id TEXT PRIMARY KEY NOT NULL,
                channel_id TEXT,
                reaction_emoji TEXT
            );
        `);

    return db;
  }

  constructor(
    private readonly _db: Database.Database,
    private readonly _guildId: string,
  ) {}

  guildSettings(): GuildSettings {
    return (
      this._db
        .prepare<[string], GuildSettings>(
          `
                SELECT
                    channel_id AS channelId,
                    emoji
                FROM guild_settings
                WHERE guild_id = ?
            `,
        )
        .get(this._guildId) ?? {
        channelId: null,
        emoji: null,
      }
    );
  }

  setGuildSettings(settings: GuildSettings): void {
    this._db
      .prepare(
        `
                INSERT INTO guild_settings (guild_id, channel_id, emoji)
                VALUES (?, ?, ?)
                ON CONFLICT (guild_id)
                DO UPDATE SET
                    channel_id = excluded.channel_id,
                    emoji = excluded.emoji
            `,
      )
      .run(this._guildId, settings.channelId, settings.emoji);
  }

  syllables(word: string): number | null {
    const row = this._db
      .prepare<[string, string], { syllables: number }>(
        `
                SELECT syllables
                FROM syllable_overrides
                where guild_id = ? AND word = ?
            `,
      )
      .get(this._guildId, word);

    return row?.syllables ?? null;
  }

  setSyllables(word: string, syllables: number): void {
    this._db
      .prepare(
        `
                INSERT INTO syllable_overrides (guild_id, word, syllables)
                values(?, ?, ?)
                ON CONFLICT (guild_od, word)
                DO UPDATE SET syllables = excluded.syllables
            `,
      )
      .run(this._guildId, word, syllables);
  }

  removeOverride(word: string): void {
    this._db
      .prepare(
        `
                DELETE FROM syllable_overrides
                WHERE guild_id = ? AND word = ?
            `,
      )
      .run(this._guildId, word);
  }

  listOverrides(): { word: string; syllables: number }[] {
    return this._db
      .prepare<[string], { word: string; syllables: number }>(
        `
                SELECT word, syllables
                FROM syllable_overrides
                WHERE guild_id = ?
            `,
      )
      .all(this._guildId);
  }
}
