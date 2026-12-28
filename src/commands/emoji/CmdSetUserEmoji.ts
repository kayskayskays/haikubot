import { CmdSetEmoji } from './CmdSetEmoji.js';
import { GuildStore } from '../../db/GuildStore.js';
import { ChatInputCommandInteraction } from 'discord.js';

export class CmdSetUserEmoji extends CmdSetEmoji<string> {
  name(): string {
    return 'set-emoji';
  }

  setEmoji(store: GuildStore, emoji: string, userId: string): string | null {
    const userSettingsRepo = store.userSettingsRepo();

    const userSettings = userSettingsRepo.userSettings(userId);
    const oldEmoji = userSettings.emoji;

    userSettingsRepo.setUserSettings(userId, {
      ...userSettings,
      emoji,
    });

    return oldEmoji;
  }

  protected restoreStateFromInteraction(
    interaction: ChatInputCommandInteraction,
  ): string {
    return interaction.user.id;
  }

  protected isEphemeral(): boolean {
    return true;
  }
}
