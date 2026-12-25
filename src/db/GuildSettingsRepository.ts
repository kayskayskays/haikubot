export type GuildSettings = Readonly<{
  channelId: string | null;
  emoji: string | null;
}>;

export interface GuildSettingsRepository {
  guildSettings(): GuildSettings;

  setGuildSettings(settings: GuildSettings): void;
}
