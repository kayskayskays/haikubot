import 'dotenv/config';
import { CommandRegistry } from './commands/CommandRegistry.js';
import { Client, Events, GatewayIntentBits } from 'discord.js';
import { ClientWrapper } from './client/ClientWrapper.js';
import { registerHandlers } from './client/handlers.js';
import { COMMANDS } from './util/all-commands.js';
import { SqliteClient } from './db/sqlite/SqliteClient.js';

const DB = 'haikubot.db';

const createClient = () => {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
  });

  const db = SqliteClient.open(DB);

  const cw = new ClientWrapper(client, (id) => {
    const sqliteClient = new SqliteClient(db, id);

    return {
      settingsRepo: sqliteClient,
      syllableOverrides: sqliteClient,
    };
  });

  const registry = new CommandRegistry(COMMANDS);
  registry.setClientWrapper(cw);

  registerHandlers(cw);

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isCommand()) {
      return;
    }

    try {
      await registry.executeMatching(interaction.commandName, interaction);
    } catch (e) {
      console.error(`Command ${interaction.commandName} failed:`, e);
    }
  });

  return cw;
};

const run = async () => {
  const token = process.env.DISCORD_TOKEN;
  if (!token) {
    throw new Error('No token provided for the bot.');
  }

  const cw = createClient();
  await cw.login(token);
};

await run();
