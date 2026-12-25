import { Command } from './Command.js';
import {
  ApplicationCommandDataResolvable,
  ChatInputCommandInteraction,
  SlashCommandBuilder,
} from 'discord.js';
import { FISH } from "../util/fish.js";

export class CmdSetEmoji extends Command<ChatInputCommandInteraction> {
  name(): string {
    return 'set-emoji';
  }

  data(): ApplicationCommandDataResolvable {
    return new SlashCommandBuilder()
      .setName(this.name())
      .setDescription('Set the emoji to be used when haikus are detected.')
      .addStringOption((opt) =>
        opt.setName('emoji').setDescription('The emoji.').setRequired(true),
      );
  }

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const emoji = interaction.options.getString('emoji');

    const store = this.guildStore(interaction);
    if (!store) {
      return;
    }

    const settingsRepo = store.settingsRepo;
    const oldSettings = settingsRepo.guildSettings();
    const oldEmoji = oldSettings.emoji ?? FISH;

    settingsRepo.setGuildSettings({
      ...oldSettings,
      emoji,
    });

    await interaction.reply({
      content: `Updated ${oldEmoji} → ${emoji}.`,
    });
  }
}
