require("dotenv").config();
const { Client, GatewayIntentBits, Collection, EmbedBuilder, REST, Routes } = require("discord.js");
const cron = require("node-cron");
const fs = require("fs");
const path = require("path");

const { getLatestTweets } = require("./twitterClient");
const { getAllData, updateLastTweetId } = require("./tracker");

// ─── Setup Client ────────────────────────────────────────────────
const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.commands = new Collection();

// ─── Load Commands ───────────────────────────────────────────────
const commandsPath = path.join(__dirname, "commands");
const commandFiles = fs.readdirSync(commandsPath).filter((f) => f.endsWith(".js"));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  client.commands.set(command.data.name, command);
}

// ─── Register Slash Commands ─────────────────────────────────────
async function registerCommands() {
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);
  const commands = [...client.commands.values()].map((c) => c.data.toJSON());

  try {
    console.log("🔄 Mendaftarkan slash commands...");
    await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
    console.log("✅ Slash commands berhasil didaftarkan!");
  } catch (err) {
    console.error("❌ Gagal mendaftarkan slash commands:", err);
  }
}

// ─── Polling Twitter ─────────────────────────────────────────────
async function pollTwitter() {
  const data = getAllData();

  for (const [guildId, guildData] of Object.entries(data)) {
    const { channelId, accounts } = guildData;
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel) continue;

    for (const [username, info] of Object.entries(accounts)) {
      const tweets = await getLatestTweets(info.userId, info.lastTweetId);
      if (!tweets.length) continue;

      // Kirim dari tweet terlama ke terbaru
      const sorted = [...tweets].reverse();

      for (const tweet of sorted) {
        const tweetUrl = `https://twitter.com/${username}/status/${tweet.id}`;

        const embed = new EmbedBuilder()
          .setColor(0x1da1f2)
          .setAuthor({
            name: `@${username}`,
            iconURL: `https://unavatar.io/twitter/${username}`,
            url: `https://twitter.com/${username}`,
          })
          .setDescription(tweet.text)
          .addFields({ name: "🔗 Link Tweet", value: tweetUrl })
          .setTimestamp(new Date(tweet.created_at))
          .setFooter({ text: "Twitter / X Tracker" });

        await channel.send({ embeds: [embed] }).catch(console.error);
      }

      // Update lastTweetId ke tweet terbaru
      updateLastTweetId(guildId, username, sorted[sorted.length - 1].id);

      // Delay antar akun agar tidak kena rate limit
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

// ─── Event Handlers ──────────────────────────────────────────────
client.once("ready", async () => {
  console.log(`✅ Bot online sebagai ${client.user.tag}`);
  await registerCommands();

  const interval = parseInt(process.env.CHECK_INTERVAL || "5");
  console.log(`⏱️  Polling Twitter setiap ${interval} menit...`);

  // Jalankan langsung saat pertama kali
  pollTwitter();

  // Jadwalkan polling
  cron.schedule(`*/${interval} * * * *`, () => {
    console.log(`[${new Date().toLocaleTimeString()}] 🔍 Mengecek tweet baru...`);
    pollTwitter();
  });
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(err);
    const msg = { content: "❌ Terjadi error saat menjalankan perintah.", ephemeral: true };
    interaction.replied ? interaction.followUp(msg) : interaction.reply(msg);
  }
});

// ─── Login ───────────────────────────────────────────────────────
client.login(process.env.DISCORD_TOKEN);