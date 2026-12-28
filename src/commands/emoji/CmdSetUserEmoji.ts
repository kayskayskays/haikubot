import { CmdSetEmoji } from './CmdSetEmoji.js';
import { GuildStore } from '../../db/GuildStore.js';
import { ChatInputCommandInteraction } from 'discord.js';

export class CmdSetUserEmoji extends CmdSetEmoji {
  name(): string {
    return 'set-emoji';
  }

  setEmoji(
    store: GuildStore,
    emoji: string,
    interaction: ChatInputCommandInteraction,
  ): string | null {
    const userId = interaction.user.id;

    const userSettingsRepo = store.userSettingsRepo();

    const userSettings = userSettingsRepo.userSettings(userId);
    const oldEmoji = userSettings.emoji;

    userSettingsRepo.setUserSettings(userId, {
      ...userSettings,
      emoji,
    });

    return oldEmoji;
  }

  protected isEphemeral(): boolean {
    return true;
  }
}
