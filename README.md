# 🐦 Discord Twitter/X Tracker Bot

Bot Discord untuk memantau tweet terbaru dari akun Twitter/X pilihan dan mengirimkan notifikasi otomatis ke channel Discord.

---

## ✨ Fitur

- 🔔 Notifikasi otomatis tweet baru via Discord Embed
- ➕ Tambah & hapus akun Twitter yang di-track
- 📋 Lihat daftar akun yang sedang di-track
- 💾 Data tersimpan permanen di file JSON
- 🌐 Mendukung banyak server Discord sekaligus
- ⚡ Polling otomatis setiap N menit (bisa dikonfigurasi)

---

## 📁 Struktur Proyek
discord-twitter-tracker/
├── src/
│ ├── bot.js # Entry point bot
│ ├── twitterClient.js # Wrapper Twitter API
│ ├── tracker.js # Manajemen data JSON
│ └── commands/
│ ├── track.js # Command /track
│ ├── untrack.js # Command /untrack
│ └── list.js # Command /list
├── data/
│ └── tracked.json # Database tracking (auto-generated)
├── .env # Konfigurasi & credentials
├── .gitignore
├── package.json
└── README.md

---

## ⚙️ Persyaratan

- [Node.js](https://nodejs.org/) v18 atau lebih baru
- Akun [Discord Developer](https://discord.com/developers/applications)
- Akun [Twitter Developer](https://developer.twitter.com/) (Free Tier cukup)

---

## 🚀 Cara Instalasi

### 1. Clone atau download project ini

```bash
git clone https://github.com/imaduddin007/discord-twitter-tracker.git
cd discord-twitter-tracker

npm install

cp .env.example .env

Lalu isi nilainya:

DISCORD_TOKEN=your_discord_bot_token
CLIENT_ID=your_discord_client_id

TWITTER_BEARER_TOKEN=your_twitter_bearer_token
TWITTER_API_KEY=your_twitter_api_key
TWITTER_API_SECRET=your_twitter_api_secret
TWITTER_ACCESS_TOKEN=your_twitter_access_token
TWITTER_ACCESS_SECRET=your_twitter_access_secret

CHECK_INTERVAL=5

# Production
npm start

# Development (auto-restart)
npm run dev

🔑 Cara Mendapatkan Token
Discord Bot Token
1. Buka Discord Developer Portal
2. Klik New Application → beri nama
3. Masuk ke menu Bot → klik Reset Token → copy token
4. Di menu OAuth2 → URL Generator:
    - Centang bot dan applications.commands
    - Centang permission: Send Messages, Embed Links, View Channels
5. Buka URL yang dihasilkan untuk invite bot ke server

Twitter API Token
1. Buka Twitter Developer Portal
2. Buat project & app baru
3. Masuk ke Keys and Tokens
4. Copy: Bearer Token, API Key, API Secret, Access Token, Access Secret

🎮 Cara Penggunaan
Command	| Deskripsi	| Contoh
/track 	| <username> | Mulai tracking akun Twitter	/track elonmusk
/untrack | <username> | Berhenti tracking akun	/untrack elonmusk
/list	 | Lihat semua akun yang di-track | /list

📌 Catatan Penting
- Maksimal 10 akun per server Discord
- Gunakan Twitter API Free Tier (gratis, 1 juta tweet/bulan)
- Bot hanya mengirim tweet original (bukan retweet/reply)
- CHECK_INTERVAL minimal 5 menit agar tidak kena rate limit Twitter
- File data/tracked.json otomatis dibuat saat pertama kali bot dijalankan

🛠️ Troubleshooting
Masalah	| Solusi
Bot	| tidak merespons command	Pastikan CLIENT_ID di .env sudah benar
Tweet |  tidak muncul	Cek TWITTER_BEARER_TOKEN, pastikan akun Twitter tidak private
Error | rate limit	Naikkan nilai CHECK_INTERVAL di .env
Bot | offline	Pastikan DISCORD_TOKEN valid dan bot sudah di-invite ke server

📜 Lisensi
MIT License — bebas digunakan dan dimodifikasi.
---

> 💡 **Tips:** Tambahkan juga file `.env.example` (copy dari `.env` tapi **kosongkan nilainya**) agar orang lain yang menggunakan project ini tahu variabel apa saja yang dibutuhkan!