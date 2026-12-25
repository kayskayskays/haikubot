import { Command } from './Command.js';
import {
  CommandInteraction,
  REST,
  RESTGetCurrentApplicationResult,
  Routes,
} from 'discord.js';
import { ClientWrapper } from '../client/ClientWrapper.js';

export class CommandRegistry {
  private readonly _registry: Map<string, Command<CommandInteraction>> =
    new Map();

  constructor(cmds: Command<CommandInteraction>[]) {
    cmds.forEach((cmd) => this._registry.set(cmd.name(), cmd));
  }

  setClientWrapper(cw: ClientWrapper) {
    for (const value of this._registry.values()) {
      value.setClientWrapper(cw);
    }
  }

  async executeMatching(
    name: string,
    interaction: CommandInteraction,
  ): Promise<void> {
    this._registry.get(name)?.execute(interaction);
  }

  async deployAll(token: string): Promise<void> {
    const rest = new REST({ version: '10' }).setToken(token);

    const app = (await rest.get(
      Routes.currentApplication(),
    )) as RESTGetCurrentApplicationResult;

    const body = [...this._registry.values()].map((cmd) => cmd.data());

    const result = await rest.put(Routes.applicationCommands(app.id), {
      body,
    });

    console.log('Registered commands:', result);
  }
}
