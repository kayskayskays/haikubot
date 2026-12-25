import { Command } from './Command.js';
import { ChatInputCommandInteraction, SlashCommandBuilder } from 'discord.js';

export class CmdSetWriteableChannel extends Command<ChatInputCommandInteraction> {
  static readonly KEY: string = 'writeable-channel';

  name(): string {
    return 'set-channel';
  }

  data() {
    return new SlashCommandBuilder()
      .setName(this.name())
      .setDescription('Sets the current channel for the bot to write to.');
  }

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const channelId = interaction.channelId;

    const store = this.guildStore(interaction);
    if (!store) {
      return;
    }

    const settingsRepo = store.settingsRepo;

    settingsRepo.setGuildSettings({
      ...settingsRepo.guildSettings(),
      channelId,
    });

    await interaction.reply('Success!');
  }
}
