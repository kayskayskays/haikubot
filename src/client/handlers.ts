import { ChannelType, EmbedBuilder, Events, Message } from 'discord.js';
import { Haiku, parseHaiku } from '../haiku/haiku.js';
import { ClientWrapper } from './ClientWrapper.js';
import { FISH } from '../util/fish.js';

const onLogin = (cw: ClientWrapper) => {
  const c = cw.client();
  c.once(Events.ClientReady, (c) =>
    console.log(`Logged in as ${c.user.displayName}.`),
  );
};

const onMessage = (cw: ClientWrapper) => {
  const c = cw.client();

  c.on(Events.MessageCreate, async (msg: Message) => {
    if (!msg.inGuild()) {
      return;
    }

    if (msg.author.bot) {
      return;
    }

    const guildId = msg.guildId;

    const store = cw.guildStore(guildId);
    if (!store) {
      console.error(`No guild store for guild '${guildId}'`);
      return;
    }

    const guildSettings = store.settingsRepo.guildSettings();

    const channelId = guildSettings.channelId;
    if (!channelId) {
      return;
    }

    const haiku = parseHaiku(store.syllableOverrides, msg.content);
    if (!haiku) {
      return;
    }

    const channel = await c.channels
      .fetch(channelId)
      .catch((e) => console.error(e));

    const msgChannelId = msg.channel.id;
    if (msgChannelId === channelId) {
      return;
    }

    for (const emoji of ['🇭', '🇦', '🇮', '🇰', '🇺']) {
      await msg.react(emoji);
    }

    const emoji = guildSettings.emoji ?? FISH;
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

export const registerHandlers = (cw: ClientWrapper) => {
  onLogin(cw);
  onMessage(cw);
};
