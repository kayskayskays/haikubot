import { CmdCountSyllables } from '../commands/CmdCountSyllables.js';
import { CmdCountSyllablesPerWord } from '../commands/CmdCountSyllablesPerWord.js';
import { CmdSetWriteableChannel } from '../commands/CmdSetWriteableChannel.js';
import { CmdUpdateSyllableCount } from '../commands/CmdUpdateSyllableCount.js';
import { CmdListSyllableCountOverrides } from '../commands/CmdListSyllableCountOverrides.js';
import { CmdSetEmoji } from '../commands/CmdSetEmoji.js';

export const COMMANDS = [
  new CmdCountSyllables(),
  new CmdCountSyllablesPerWord(),
  new CmdSetWriteableChannel(),
  new CmdUpdateSyllableCount(),
  new CmdListSyllableCountOverrides(),
  new CmdSetEmoji(),
];
