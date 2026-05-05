const { TwitterApi } = require("twitter-api-v2");
require("dotenv").config();

const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_SECRET,
});

const bearerClient = new TwitterApi(process.env.TWITTER_BEARER_TOKEN);
const readOnlyClient = bearerClient.readOnly;

/**
 * Ambil user ID dari username Twitter
 */
async function getUserByUsername(username) {
  try {
    const user = await readOnlyClient.v2.userByUsername(username, {
      "user.fields": ["id", "name", "username", "profile_image_url", "description"],
    });
    return user.data;
  } catch (err) {
    console.error(`[Twitter] Gagal mendapatkan user @${username}:`, err.message);
    return null;
  }
}

/**
 * Ambil tweet terbaru dari user ID
 */
async function getLatestTweets(userId, sinceId = null) {
  try {
    const params = {
      max_results: 5,
      "tweet.fields": ["created_at", "text", "attachments", "entities"],
      expansions: ["attachments.media_keys", "author_id"],
      "media.fields": ["url", "preview_image_url", "type"],
      exclude: ["retweets", "replies"],
    };

    if (sinceId) params.since_id = sinceId;

    const tweets = await readOnlyClient.v2.userTimeline(userId, params);
    return tweets.data?.data || [];
  } catch (err) {
    console.error(`[Twitter] Gagal mengambil tweet untuk userId ${userId}:`, err.message);
    return [];
  }
}

module.exports = { getUserByUsername, getLatestTweets };