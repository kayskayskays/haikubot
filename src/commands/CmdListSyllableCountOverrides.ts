import { Command } from './Command.js';
import {
  ChatInputCommandInteraction,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { GuildStore } from '../db/GuildStore.js';

export class CmdListSyllableCountOverrides extends Command<ChatInputCommandInteraction> {
  name(): string {
    return 'list-overrides';
  }

  data() {
    return new SlashCommandBuilder()
      .setName(this.name())
      .setDescription('Lists all syllable count overrides.');
  }

  async executeWithStore(
    interaction: ChatInputCommandInteraction,
    store: GuildStore,
  ): Promise<void> {
    const response = store
      .syllableOverrides()
      .listOverrides()
      .map((override) => `**${override.word}** -> ${override.syllables}`)
      .join('\n');

    await interaction.reply({
      content: response || 'No syllable overrides found.',
      flags: MessageFlags.Ephemeral,
    });
  }
}
