import 'dotenv/config';
import { CommandRegistry } from './commands/CommandRegistry.js';
import { Client, GatewayIntentBits } from 'discord.js';
import { Haikubot } from './client/Haikubot.js';
import { registerHandlers } from './client/handlers.js';
import { COMMANDS } from './util/all-commands.js';
import { SqliteClient } from './db/sqlite/SqliteClient.js';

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

  const bot = new Haikubot(client, (guildId) => new SqliteClient(db, guildId));
  const registry = new CommandRegistry(COMMANDS);

  registerHandlers(bot, registry);

  return bot;
};

const token = process.env.DISCORD_TOKEN;
if (!token) {
  throw new Error('No token provided for the bot.');
}

await createBot().login(token);
