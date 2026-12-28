import { ChannelType, EmbedBuilder, Events, Message } from 'discord.js';
import { Haiku, parseHaiku } from '../haiku/haiku.js';
import { Haikubot } from './Haikubot.js';
import { FISH } from '../util/fish.js';
import { CommandRegistry } from '../commands/CommandRegistry.js';

const onLogin = (bot: Haikubot) => {
  const client = bot.client();
  client.once(Events.ClientReady, (c) =>
    console.log(`Logged in as ${c.user.displayName}.`),
  );
};

const onMessage = (bot: Haikubot) => {
  const client = bot.client();

  client.on(Events.MessageCreate, async (msg: Message) => {
    if (!msg.inGuild()) {
      return;
    }

    if (msg.author.bot) {
      return;
    }

    const guildId = msg.guildId;

    const store = bot.guildStore(guildId);
    if (!store) {
      console.error(`No guild store for guild '${guildId}'`);
      return;
    }

    const guildSettings = store.guildSettingsRepo().guildSettings();
    const userSettings = store.userSettingsRepo().userSettings(msg.author.id);

    const channelId = guildSettings.channelId;
    if (!channelId) {
      return;
    }

    const haiku = parseHaiku(store.syllableOverrides(), msg.content);
    if (!haiku) {
      return;
    }

    const channel = await client.channels
      .fetch(channelId)
      .catch((e) => console.error(e));

    const msgChannelId = msg.channel.id;
    if (msgChannelId === channelId) {
      return;
    }

    for (const emoji of ['🇭', '🇦', '🇮', '🇰', '🇺']) {
      await msg.react(emoji);
    }

    const emoji = userSettings.emoji ?? guildSettings.emoji ?? FISH; // lol
    const embedding = buildHaikuEmbedding(msg, emoji, haiku);

    if (channel?.type === ChannelType.GuildText) {
      await channel.send({ embeds: [embedding] });
    }
  });
};

const buildHaikuEmbedding = (msg: Message, emoji: string, haiku: Haiku) =>
  new EmbedBuilder()
    .setAuthor({
      name: msg.author.displayName,
      iconURL: msg.author.displayAvatarURL(),
    })
    .setTitle(`${emoji} Haiku Detected ${emoji}`)
    .setURL(msg.url)
    .setDescription(
      [
        haiku.firstLine.join(' '),
        haiku.secondLine.join(' '),
        haiku.thirdLine.join(' '),
      ].join('\n'),
    )
    .setTimestamp(msg.createdAt);

const onInteraction = (bot: Haikubot, registry: CommandRegistry) => {
  const client = bot.client();

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isCommand()) {
      return;
    }

    try {
      await registry.executeMatching(bot, interaction.commandName, interaction);
    } catch (e) {
      console.error(`Command ${interaction.commandName} failed:`, e);
    }
  });
};

const onGuildDelete = (bot: Haikubot) => {
  const client = bot.client();

  client.on(Events.GuildDelete, (guild) => {
    bot.guildStore(guild.id).delete();
  });
};

export const registerHandlers = (bot: Haikubot, registry: CommandRegistry) => {
  onLogin(bot);
  onMessage(bot);
  onInteraction(bot, registry);
  onGuildDelete(bot);
};
