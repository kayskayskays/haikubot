import { SyllableOverrides } from '../SyllableOverrides.js';
import {
  GuildSettings,
  GuildSettingsRepository,
} from '../GuildSettingsRepository.js';
import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';
import {
  UserSettings,
  UserSettingsRepository,
} from '../UserSettingsRepository.js';
import { GuildStore } from '../GuildStore.js';

export class SqliteClient
  implements
    SyllableOverrides,
    GuildSettingsRepository,
    UserSettingsRepository,
    GuildStore
{
  static open(path: string): Database.Database {
    const db = new Database(path);

    const schemaUrl = new URL('./schema.sql', import.meta.url);
    const schema = readFileSync(schemaUrl, 'utf8');

    db.exec(schema);

    return db;
  }

  constructor(
    private readonly _db: Database.Database,
    private readonly _guildId: string,
  ) {}

  syllableOverrides(): SyllableOverrides {
    return this;
  }

  guildSettingsRepo(): GuildSettingsRepository {
    return this;
  }

  userSettingsRepo(): UserSettingsRepository {
    return this;
  }

  delete(): void {
    this.deleteGuild();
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

  overrideSyllables(word: string, syllables: number): void {
    this._db
      .prepare(
        `
                INSERT INTO syllable_overrides (guild_id, word, syllables)
                values(?, ?, ?)
                ON CONFLICT (guild_id, word)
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

  userSettings(userId: string): UserSettings {
    return (
      this._db
        .prepare<[string, string], UserSettings>(
          `
                SELECT emoji
                FROM user_settings
                WHERE guild_id = ? AND user_id = ?
            `,
        )
        .get(this._guildId, userId) ?? {
        emoji: null,
      }
    );
  }

  setUserSettings(userId: string, settings: UserSettings): void {
    this._db
      .prepare(
        `
                INSERT INTO user_settings (user_id, guild_id, emoji)
                VALUES (?, ?, ?)
                ON CONFLICT (user_id, guild_id)
                DO UPDATE SET
                    emoji = excluded.emoji
            `,
      )
      .run(userId, this._guildId, settings.emoji);
  }

  deleteGuild(): void {
    this._db.transaction(() => {
      const db = this._db;
      const guildId = this._guildId;

      db.prepare(`DELETE FROM user_settings WHERE guild_id = ?`).run(guildId);

      db.prepare(`DELETE FROM syllable_overrides WHERE guild_id = ?`).run(
        guildId,
      );

      db.prepare(`DELETE FROM guild_settings WHERE guild_id = ?`).run(guildId);
    })();
  }
}
