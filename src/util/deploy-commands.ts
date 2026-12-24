import 'dotenv/config';
import { CommandRegistry } from '../commands/CommandRegistry.js';
import { COMMANDS } from './all-commands.js';

const token = process.env.DISCORD_TOKEN!;
if (!token) {
  console.error('DISCORD_TOKEN is not set.');
  process.exit(1);
}

const clientId = process.env.CLIENT_ID!;
if (!clientId) {
  console.error('CLIENT_ID is not set.');
  process.exit(1);
}

const registry = new CommandRegistry(COMMANDS);
await registry.deployAll(token, clientId).catch((err) => {
  console.error('Failed to deploy commands:', err);
  process.exit(1);
});
