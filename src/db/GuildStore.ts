import { SyllableOverrides } from './SyllableOverrides.js';
import { GuildSettingsRepository } from './GuildSettingsRepository.js';

export type GuildStore = Readonly<{
  syllableOverrides: SyllableOverrides;
  settingsRepo: GuildSettingsRepository;
}>;
