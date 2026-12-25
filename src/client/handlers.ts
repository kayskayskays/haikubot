import { ChannelType, Events, Message } from 'discord.js';
import { formatHaiku, parseHaiku } from '../util/util.js';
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
    const embedding = formatHaiku(msg, emoji, haiku);

    if (channel?.type === ChannelType.GuildText) {
      await channel.send({ embeds: [embedding] });
    }
  });
};

export const registerHandlers = (cw: ClientWrapper) => {
  onLogin(cw);
  onMessage(cw);
};
