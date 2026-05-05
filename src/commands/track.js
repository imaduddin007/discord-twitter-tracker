const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { getUserByUsername } = require("../twitterClient");
const { addTrackedAccount, getTrackedAccounts } = require("../tracker");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("track")
    .setDescription("Track akun Twitter/X di channel ini")
    .addStringOption((opt) =>
      opt
        .setName("username")
        .setDescription("Username Twitter (tanpa @)")
        .setRequired(true)
    ),

  async execute(interaction) {
    await interaction.deferReply();

    const username = interaction.options.getString("username").replace("@", "").toLowerCase();
    const guildId = interaction.guildId;
    const channelId = interaction.channelId;

    // Cek batas maksimal akun
    const accounts = getTrackedAccounts(guildId);
    if (Object.keys(accounts).length >= 10) {
      return interaction.editReply("❌ Maksimal 10 akun Twitter per server.");
    }

    if (accounts[username]) {
      return interaction.editReply(`⚠️ Akun **@${username}** sudah di-track!`);
    }

    // Cari user di Twitter
    const user = await getUserByUsername(username);
    if (!user) {
      return interaction.editReply(`❌ Akun Twitter **@${username}** tidak ditemukan.`);
    }

    addTrackedAccount(guildId, channelId, username, user.id);

    const embed = new EmbedBuilder()
      .setColor(0x1da1f2)
      .setTitle("✅ Twitter Tracker Ditambahkan")
      .setThumbnail(`https://unavatar.io/twitter/${username}`)
      .addFields(
        { name: "👤 Akun", value: `[@${user.username}](https://twitter.com/${user.username})`, inline: true },
        { name: "📛 Nama", value: user.name, inline: true },
        { name: "📢 Channel Notifikasi", value: `<#${channelId}>`, inline: false },
        { name: "📝 Bio", value: user.description || "_Tidak ada bio_", inline: false }
      )
      .setFooter({ text: "Tweet baru akan dikirim ke channel ini setiap beberapa menit." })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};