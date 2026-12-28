import { CmdSetEmoji } from './CmdSetEmoji.js';
import { GuildStore } from '../../db/GuildStore.js';
import {
  PermissionFlagsBits,
  SlashCommandOptionsOnlyBuilder,
} from 'discord.js';

export class CmdSetGuildEmoji extends CmdSetEmoji {
  name(): string {
    return 'set-guild-emoji';
  }

  override data(): SlashCommandOptionsOnlyBuilder {
    return super
      .data()
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);
  }

  setEmoji(store: GuildStore, emoji: string): string | null {
    const guildSettingsRepo = store.guildSettingsRepo();

    const guildSettings = guildSettingsRepo.guildSettings();
    const oldEmoji = guildSettings.emoji;

    guildSettingsRepo.setGuildSettings({
      ...guildSettingsRepo.guildSettings(),
      emoji,
    });

    return oldEmoji;
  }

  protected restoreStateFromInteraction(): void {}
}
