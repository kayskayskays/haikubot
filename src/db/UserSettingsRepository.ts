export type UserSettings = Readonly<{
  emoji: string | null;
}>;

export interface UserSettingsRepository {
  userSettings(userId: string): UserSettings;

  setUserSettings(userId: string, settings: UserSettings): void;
}
