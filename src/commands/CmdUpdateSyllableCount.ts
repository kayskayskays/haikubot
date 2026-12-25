import { Command } from './Command.js';
import {
  ApplicationCommandDataResolvable,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from 'discord.js';

export class CmdUpdateSyllableCount extends Command<ChatInputCommandInteraction> {
  name(): string {
    return 'update-syllable-count';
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
          .setMinValue(0),
      )
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);
  }

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const word = interaction.options.getString('word', true);
    const count = interaction.options.getInteger('count', true);

    const store = this.guildStore(interaction);
    if (!store) {
      return;
    }

    store.syllableOverrides.setSyllables(word, count);

    await interaction.reply({
      content: `Updated **${word}** → ${count} syllable(s).`,
    });
  }
}
