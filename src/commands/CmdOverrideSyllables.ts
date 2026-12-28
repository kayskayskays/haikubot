import { Command } from './Command.js';
import {
    ApplicationCommandDataResolvable,
    ChatInputCommandInteraction,
    PermissionFlagsBits,
    SlashCommandBuilder,
} from 'discord.js';
import { GuildStore } from '../db/GuildStore.js';

export class CmdOverrideSyllables extends Command<ChatInputCommandInteraction> {
  name(): string {
    return 'override-syllables';
  }

  data(): ApplicationCommandDataResolvable {
    return new SlashCommandBuilder()
      .setName(this.name())
      .setDescription('Set the syllable count for a word.')
      .addStringOption((opt) =>
        opt
          .setName('word')
          .setDescription('The word to update.')
          .setRequired(true),
      )
      .addIntegerOption((opt) =>
        opt
          .setName('count')
          .setDescription('Syllable count.')
          .setRequired(true)
          .setMinValue(1),
      )
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);
  }

  async executeWithStore(
    interaction: ChatInputCommandInteraction,
    store: GuildStore,
  ): Promise<void> {
    const word = interaction.options.getString('word', true);
    const count = interaction.options.getInteger('count', true);

    store.syllableOverrides().overrideSyllables(word, count);

    await interaction.reply({
      content: `**${word}** → ${count} syllable(s)`,
    });
  }
}
