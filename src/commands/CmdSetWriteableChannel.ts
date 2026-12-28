import { Command } from './Command.js';
import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from 'discord.js';
import { GuildStore } from '../db/GuildStore.js';

export class CmdSetWriteableChannel extends Command<ChatInputCommandInteraction> {
  name(): string {
    return 'set-channel';
  }

  data() {
    return new SlashCommandBuilder()
      .setName(this.name())
      .setDescription('Sets the current channel for the bot to write to.')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);
  }

  async executeWithStore(
    interaction: ChatInputCommandInteraction,
    store: GuildStore,
  ): Promise<void> {
    const channelId = interaction.channelId;
    const settingsRepo = store.guildSettingsRepo();

    settingsRepo.setGuildSettings({
      ...settingsRepo.guildSettings(),
      channelId,
    });

    await interaction.reply('Success!');
  }
}
