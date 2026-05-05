const { SlashCommandBuilder } = require("discord.js");
const { removeTrackedAccount } = require("../tracker");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("untrack")
    .setDescription("Berhenti tracking akun Twitter/X")
    .addStringOption((opt) =>
      opt
        .setName("username")
        .setDescription("Username Twitter (tanpa @)")
        .setRequired(true)
    ),

  async execute(interaction) {
    const username = interaction.options.getString("username").replace("@", "").toLowerCase();
    const guildId = interaction.guildId;

    const removed = removeTrackedAccount(guildId, username);

    if (!removed) {
      return interaction.reply(`❌ Akun **@${username}** tidak ada dalam daftar tracking.`);
    }

    await interaction.reply(`✅ Akun **@${username}** berhasil dihapus dari tracking.`);
  },
};