import {
  ApplicationCommandType,
  ContextMenuCommandBuilder,
  MessageContextMenuCommandInteraction,
  MessageFlags,
} from 'discord.js';
import { Command } from './Command.js';
import { extractCountedWords, sumSyllables } from '../haiku/words.js';

export class CmdCountSyllablesPerWord extends Command<MessageContextMenuCommandInteraction> {
  name(): string {
    return 'Count Syllables (per word)';
  }

  data() {
    return new ContextMenuCommandBuilder()
      .setName(this.name())
      .setType(ApplicationCommandType.Message);
  }

  async execute(
    interaction: MessageContextMenuCommandInteraction,
  ): Promise<void> {
    const msg = interaction.targetMessage;
    const content = msg.content;

    const store = this.guildStore(interaction);
    if (!store) {
      return;
    }

    const wordsWithSyllables = extractCountedWords(
      store.syllableOverrides,
      content,
    );
    const total = sumSyllables(wordsWithSyllables);

    const response = ['']
      .concat(wordsWithSyllables.map((w) => `${w.word}: ${w.syllables}`))
      .concat(`\n**Total**: ${total}`)
      .join('\n');

    await interaction.reply({
      content: response,
      flags: MessageFlags.Ephemeral,
    });
  }
}
