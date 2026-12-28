import {
  ApplicationCommandDataResolvable,
  CommandInteraction,
} from 'discord.js';
import { Haikubot } from '../client/Haikubot.js';
import { GuildStore } from '../db/GuildStore.js';

export abstract class Command<T extends CommandInteraction> {
  protected guildStore(bot: Haikubot, interaction: T): GuildStore | undefined {
    const guildId = interaction.guildId;

    if (!guildId) {
      console.error('No guildId found.');
      return undefined;
    }

    return bot.guildStore(guildId);
  }

  abstract name(): string;

  abstract data(): ApplicationCommandDataResolvable;

  async execute(bot: Haikubot, interaction: T): Promise<void> {
    const store = this.guildStore(bot, interaction);
    if (!store) {
      return;
    }

    return this.executeWithStore(interaction, store);
  }

  protected abstract executeWithStore(
    interaction: T,
    store: GuildStore,
  ): Promise<void>;
}
