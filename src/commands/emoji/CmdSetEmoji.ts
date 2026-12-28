import { Command } from '../Command.js';
import {
  ChatInputCommandInteraction,
  Guild,
  MessageFlags,
  parseEmoji,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
} from 'discord.js';
import { GuildStore } from '../../db/GuildStore.js';
import { FISH } from '../../util/fish.js';

export abstract class CmdSetEmoji<
  S = void,
> extends Command<ChatInputCommandInteraction> {
  private static readonly UNICODE_EMOJI = /^\p{RGI_Emoji}$/v;
  private static readonly GUILD_EMOJI = /^<a?:\w+:\d+>$/;

  data(): SlashCommandOptionsOnlyBuilder {
    return new SlashCommandBuilder()
      .setName(this.name())
      .setDescription('Set the emoji to be used when haikus are detected.')
      .addStringOption((opt) =>
        opt.setName('emoji').setDescription('The emoji.').setRequired(true),
      );
  }

  abstract setEmoji(
    guildStore: GuildStore,
    emoji: string,
    state: S,
  ): string | null;

  protected abstract restoreStateFromInteraction(
    interaction: ChatInputCommandInteraction,
  ): S;

  protected isEphemeral(): boolean {
    return false;
  }

  async executeWithStore(
    interaction: ChatInputCommandInteraction,
    store: GuildStore,
  ): Promise<void> {
    const input = interaction.options.getString('emoji', true).trim();

    const state = this.restoreStateFromInteraction(interaction);

    const emoji = await CmdSetEmoji.emoji(input, interaction.guild);
    if (!emoji) {
      await interaction.reply({
        content:
          'Please provide a valid Unicode emoji or a usable server emoji.',
        flags: MessageFlags.Ephemeral,
      });

      return;
    }

    const oldEmoji = this.setEmoji(store, emoji, state) ?? FISH;

    await interaction.reply({
      content: `${oldEmoji} → ${emoji}`,
      flags: this.isEphemeral() ? MessageFlags.Ephemeral : undefined,
    });
  }

  private static async emoji(
    input: string,
    guild: Guild | null,
  ): Promise<string | null> {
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
