import {
  ApplicationCommandDataResolvable,
  CommandInteraction,
} from 'discord.js';
import { Haikubot } from '../client/Haikubot.js';
import { GuildStore } from '../db/GuildStore.js';

export abstract class Command<T extends CommandInteraction> {
  private _bot: Haikubot | undefined;

  setHaikubot(bot: Haikubot): void {
    this._bot = bot;
  }

  protected haikubot(): Haikubot | undefined {
    return this._bot;
  }

  protected guildStore(interaction: T): GuildStore | undefined {
    const guildId = interaction.guildId;

    if (!guildId) {
      console.error('No guildId found.');
      return undefined;
    }

    const store = this.haikubot()?.guildStore(guildId);
    if (!store) {
      console.error('No guild store found.');
      return undefined;
    }

    return store;
  }

  abstract name(): string;

  abstract data(): ApplicationCommandDataResolvable;

  async execute(interaction: T): Promise<void> {
    const guildStore = this.guildStore(interaction);
    if (!guildStore) {
      return;
    }

    return this.executeWithStore(interaction, guildStore);
  }

  protected abstract executeWithStore(
    interaction: T,
    guildStore: GuildStore,
  ): Promise<void>;
}
