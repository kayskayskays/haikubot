import {
  ApplicationCommandDataResolvable,
  CommandInteraction,
} from 'discord.js';
import { ClientWrapper } from '../client/ClientWrapper.js';
import { GuildStore } from '../db/GuildStore.js';

export abstract class Command<T extends CommandInteraction> {
  private _cw: ClientWrapper | undefined;

  setClientWrapper(cw: ClientWrapper): void {
    this._cw = cw;
  }

  protected clientWrapper(): ClientWrapper | undefined {
    return this._cw;
  }

  protected guildStore(interaction: T): GuildStore | undefined {
    const guildId = interaction.guildId;

    if (!guildId) {
      console.error('No guildId found.');
      return undefined;
    }

    const store = this.clientWrapper()?.guildStore(guildId);
    if (!store) {
      console.error('No guild store found.');
      return undefined;
    }

    return store;
  }

  abstract name(): string;

  abstract data(): ApplicationCommandDataResolvable;

  abstract execute(interaction: T): Promise<void>;
}
