import { SyllableOverrides } from './SyllableOverrides.js';
import { GuildSettingsRepository } from './GuildSettingsRepository.js';
import { UserSettingsRepository } from './UserSettingsRepository.js';

export type GuildStore = Readonly<{
  syllableOverrides: SyllableOverrides;
  guildSettingsRepo: GuildSettingsRepository;
  userSettingsRepo: UserSettingsRepository;
}>;
