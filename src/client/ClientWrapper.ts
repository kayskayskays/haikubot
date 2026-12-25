import { Client } from 'discord.js';
import { GuildStore } from '../db/GuildStore.js';

export class ClientWrapper {
  private readonly _client: Client;
  private readonly _guildStoreFactory: (guildId: string) => GuildStore;

  private readonly _guildIdToStore = new Map<string, GuildStore>();

  constructor(
    client: Client,
    guildStoreFactory: (guildId: string) => GuildStore,
  ) {
    this._client = client;
    this._guildStoreFactory = guildStoreFactory;
  }

  client(): Client {
    return this._client;
  }

  guildStore(guildId: string): GuildStore {
    if (!this._guildIdToStore.has(guildId)) {
      this._guildIdToStore.set(guildId, this._guildStoreFactory(guildId));
    }

    return this._guildIdToStore.get(guildId)!;
  }

  async login(token: string): Promise<void> {
    await this._client.login(token);
  }
}
