const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "../data/tracked.json");

// Pastikan file data ada
function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({}));
}

/**
 * Load semua data tracking
 * Format: { guildId: { channelId, accounts: { username: { userId, lastTweetId } } } }
 */
function loadData() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
}

/**
 * Simpan data tracking
 */
function saveData(data) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

/**
 * Tambahkan akun Twitter untuk di-track
 */
function addTrackedAccount(guildId, channelId, username, userId) {
  const data = loadData();
  if (!data[guildId]) data[guildId] = { channelId, accounts: {} };
  data[guildId].channelId = channelId;
  data[guildId].accounts[username.toLowerCase()] = {
    userId,
    lastTweetId: null,
    addedAt: new Date().toISOString(),
  };
  saveData(data);
}

/**
 * Hapus akun Twitter dari tracking
 */
function removeTrackedAccount(guildId, username) {
  const data = loadData();
  if (!data[guildId]?.accounts?.[username.toLowerCase()]) return false;
  delete data[guildId].accounts[username.toLowerCase()];
  saveData(data);
  return true;
}

/**
 * Ambil semua akun yang di-track untuk sebuah guild
 */
function getTrackedAccounts(guildId) {
  const data = loadData();
  return data[guildId]?.accounts || {};
}

/**
 * Update lastTweetId setelah notifikasi dikirim
 */
function updateLastTweetId(guildId, username, tweetId) {
  const data = loadData();
  if (data[guildId]?.accounts?.[username.toLowerCase()]) {
    data[guildId].accounts[username.toLowerCase()].lastTweetId = tweetId;
    saveData(data);
  }
}

/**
 * Ambil semua data (untuk polling loop)
 */
function getAllData() {
  return loadData();
}

module.exports = {
  addTrackedAccount,
  removeTrackedAccount,
  getTrackedAccounts,
  updateLastTweetId,
  getAllData,
};