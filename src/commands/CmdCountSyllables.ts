import { Command } from './Command.js';
import {
  ApplicationCommandType,
  ContextMenuCommandBuilder,
  MessageContextMenuCommandInteraction,
  MessageFlags,
} from 'discord.js';
import { countSyllables } from '../haiku/words.js';
import { GuildStore } from '../db/GuildStore.js';

export class CmdCountSyllables extends Command<MessageContextMenuCommandInteraction> {
  name(): string {
    return 'Count Syllables';
  }

  data() {
    return new ContextMenuCommandBuilder()
      .setName(this.name())
      .setType(ApplicationCommandType.Message);
  }

  async executeWithStore(
    interaction: MessageContextMenuCommandInteraction,
    store: GuildStore,
  ): Promise<void> {
    const msg = interaction.targetMessage;
    const content = msg.content;

    await interaction.reply({
      content: `${countSyllables(store.syllableOverrides(), content)} syllables.`,
      flags: MessageFlags.Ephemeral,
    });
  }
}
