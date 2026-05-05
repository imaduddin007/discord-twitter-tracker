const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { getTrackedAccounts } = require("../tracker");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("list")
    .setDescription("Lihat daftar akun Twitter yang sedang di-track"),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const accounts = getTrackedAccounts(guildId);
    const entries = Object.entries(accounts);

    if (entries.length === 0) {
      return interaction.reply("📭 Belum ada akun Twitter yang di-track. Gunakan `/track <username>`.");
    }

    const list = entries
      .map(([username, info], i) => {
        const date = new Date(info.addedAt).toLocaleDateString("id-ID");
        return `\`${i + 1}.\` [@${username}](https://twitter.com/${username}) — ditambahkan ${date}`;
      })
      .join("\n");

    const embed = new EmbedBuilder()
      .setColor(0x1da1f2)
      .setTitle("🐦 Daftar Akun Twitter yang Di-track")
      .setDescription(list)
      .setFooter({ text: `Total: ${entries.length}/10 akun` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};