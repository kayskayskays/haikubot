# Haikubot

A Discord bot on the prowl for accidental haikus in otherwise ordinary Discord conversations.

Haikubot detects messages that follow a 5-7-5 syllable pattern. It reacts to such messages once detected, and shares
the formatted haikus in a dedicated channel.

## Features

- Automatic haiku detection.
- Customisable haiku channel and emoji.
- Message syllable counting and per-word syllable breakdowns.
- Server-specific syllable count overrides.
- Persistent server settings using SQLite.
- Reproducible builds with Nix.

## Commands

### Slash commands

| Command               | Description                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------- |
| `/set-channel`        | Set the current channel as the haiku channel.                                               |
| `/set-emoji`          | Set the emoji displayed when a haiku is detected, for your user. Overrides the guild emoji. |
| `/set-guild-emoji`    | Set the emoji displayed when a haiku is detected, for the guild.                            |
| `/override-syllables` | Override the syllable count of a word.                                                      |
| `/list-overrides`     | List the server's syllable count overrides.                                                 |

### Message commands

Right-click any message and navigate to the `Apps` menu to access the following commands.

| Command                    | Description                                              |
| -------------------------- | -------------------------------------------------------- |
| Count Syllables            | Count the total syllables in a message.                  |
| Count Syllables (per word) | Display a breakdown of the syllable count for each word. |

## Self-hosting

Haikubot can be self-hosted by creating a Discord application and bot through the
[Discord Developer Portal](https://discord.com/developers/applications).

Once the bot is created, navigate to the **Bot** tab and generate a bot token by clicking
**Reset Token**. Copy the token and store it securely.

### Bot configuration

Enable the **Message Content Intent** under Bot → Privileged Gateway Intents.

When installing Haikubot to a server, enable the following scopes:

- `bot`
- `applications.commands`

Grant the bot the following permissions:

- View Channels
- Read Message History
- Send Messages
- Embed Links
- Add Reactions

### Environment variables

Haikubot requires the `DISCORD_TOKEN` environment variable for both running
the bot and deploying its commands.

Supply the bot token through the process environment or a `.env` file in
the current working directory:

```dotenv
DISCORD_TOKEN=<bot_token>
```

Never share your bot token or commit it to version control.

### Using pnpm

Requires Node.js 24.17+ and pnpm 10.26+.

```bash
git clone https://github.com/kayskayskays/haikubot.git
cd haikubot

pnpm install
pnpm deploy-commands
pnpm start
```

### Using Nix

With Nix and flakes enabled, register the Discord commands:

```bash
nix shell github:kayskayskays/haikubot -c haikubot-deploy
```

Then start the bot:

```bash
nix run github:kayskayskays/haikubot
```

Ensure the required environment variables are configured, or that a `.env`
file exists in your current working directory.

## Configuration

Once the bot is running, execute `/set-channel` in the channel where you want detected haikus to appear.

Settings and syllable overrides are stored in `haikubot.db`, which is automatically created in the bot's working directory.

Discord commands are registered globally and only need to be redeployed when their definitions change.

## Accuracy

Syllable counts are estimated and may not always be accurate.
Each server can define its own syllable count overrides to correct these discrepancies.

## Contributing

Feel free to make a PR!
