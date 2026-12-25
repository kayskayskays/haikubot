import { Command } from './Command.js';
import {
    ApplicationCommandDataResolvable,
    ChatInputCommandInteraction, Guild, MessageFlags, parseEmoji,
    SlashCommandBuilder,
} from 'discord.js';
import { FISH } from "../util/fish.js";

export class CmdSetEmoji extends Command<ChatInputCommandInteraction> {
    private static readonly UNICODE_EMOJI = /^\p{RGI_Emoji}$/v;
    private static readonly GUILD_EMOJI = /^<a?:\w+:\d+>$/;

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
    const input = interaction.options.getString('emoji', true).trim();

    const store = this.guildStore(interaction);
    if (!store) {
      return;
    }

    const emoji = await CmdSetEmoji.emoji(input, interaction.guild);
    if (!emoji) {
        await interaction.reply({
            content: 'Please provide a valid Unicode emoji or a usable server emoji.',
            flags: MessageFlags.Ephemeral,
        });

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
      content: `${oldEmoji} → ${emoji}`,
    });
  }

  private static async emoji(input: string, guild: Guild | null): Promise<string | null> {
      if (this.UNICODE_EMOJI.test(input)) {
          return input;
      }

      if (!guild) {
          return null;
      }

      if (!this.GUILD_EMOJI.test(input)) {
          return null;
      }

      const parsed = parseEmoji(input);
      if (!parsed?.id) {
          return null;
      }

      const emojis = await guild.emojis.fetch();
      const emoji = emojis.get(parsed.id);

      if (!emoji || emoji.available === false) {
          return null;
      }

      return emoji?.toString() ?? null;
  }
}
