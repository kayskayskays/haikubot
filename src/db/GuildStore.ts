import { SyllableOverrides } from './SyllableOverrides.js';
import { GuildSettingsRepository } from './GuildSettingsRepository.js';
import { UserSettingsRepository } from './UserSettingsRepository.js';

export interface GuildStore {
  syllableOverrides(): SyllableOverrides;

  guildSettingsRepo(): GuildSettingsRepository;

  userSettingsRepo(): UserSettingsRepository;

  delete(): void;
}
