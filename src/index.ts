import 'dotenv/config';
import { CommandRegistry } from './commands/CommandRegistry.js';
import { Client, GatewayIntentBits } from 'discord.js';
import { Haikubot } from './client/Haikubot.js';
import { registerHandlers } from './client/handlers.js';
import { COMMANDS } from './util/all-commands.js';
import { SqliteClient } from './db/sqlite/SqliteClient.js';
import { GuildStore } from './db/GuildStore.js';
import { GuildSettingsRepository } from './db/GuildSettingsRepository.js';
import { SyllableOverrides } from './db/SyllableOverrides.js';
import { UserSettingsRepository } from './db/UserSettingsRepository.js';

const DB = 'haikubot.db';

const createBot = () => {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
  });

  const db = SqliteClient.open(DB);

  const bot = new Haikubot(client, (guildId) => {
    const sqliteClient = new SqliteClient(db, guildId);

    return new (class implements GuildStore {
      syllableOverrides(): SyllableOverrides {
        return sqliteClient;
      }

      guildSettingsRepo(): GuildSettingsRepository {
        return sqliteClient;
      }
      userSettingsRepo(): UserSettingsRepository {
        return sqliteClient;
      }

      delete(): void {
        sqliteClient.deleteGuild();
      }
    })();
  });

  const registry = new CommandRegistry(COMMANDS);
  registry.setHaikubot(bot);

  registerHandlers(bot, registry);

  return bot;
};

const token = process.env.DISCORD_TOKEN;
if (!token) {
  throw new Error('No token provided for the bot.');
}

await createBot().login(token);
