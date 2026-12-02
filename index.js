
const TelegramBot = require("node-telegram-bot-api");

const BOT_TOKEN = process.env.BOT_TOKEN;
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

if (!BOT_TOKEN || !YOUTUBE_API_KEY) {
  throw new Error("Missing API Keys");
}

const bot = new TelegramBot(BOT_TOKEN, {
  polling: true
});

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    "🎬 Welcome to NOVA BOT!\n\nYouTube Video ရှာချင်တဲ့ နာမည်ကို ရိုက်ထည့်ပါ။\n\nဥပမာ - Myanmar Music"
  );
});

bot.onText(/\/help/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    "🔎 Video နာမည်ရိုက်ထည့်ပြီး Search လုပ်နိုင်ပါတယ်။"
  );
});

bot.on("message", async (msg) => {
  if (!msg.text || msg.text.startsWith("/")) return;

  const chatId = msg.chat.id;
  const query = msg.text.trim();

  if (!query) return;

  try {
    await bot.sendMessage(chatId, "🔍 Video ရှာနေပါတယ်...");

    const url = new URL(
      "https://www.googleapis.com/youtube/v3/search"
    );

    url.search = new URLSearchParams({
      part: "snippet",
      q: query,
      type: "video",
      maxResults: "5",
      key: YOUTUBE_API_KEY
    });

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "YouTube API Error");
    }

    if (!data.items || data.items.length === 0) {
      return bot.sendMessage(chatId, "❌ Video မတွေ့ပါ။");
    }

    for (const item of data.items) {
      const videoId = item.id.videoId;
      const title = item.snippet.title;
      const channel = item.snippet.channelTitle;
      const image = item.snippet.thumbnails.medium.url;

      await bot.sendPhoto(chatId, image, {
        caption:
          `🎬 ${title}\n\n` +
          `📺 Channel: ${channel}\n\n` +
          `🔗 https://www.youtube.com/watch?v=${videoId}`,
        reply_markup: {
          inline_keyboard: [[
            {
              text: "▶️ Watch Video",
              url: `https://www.youtube.com/watch?v=${videoId}`
            }
          ]]
        }
      });
    }

  } catch (error) {
    console.error(error);
    bot.sendMessage(
      chatId,
      "❌ ရှာဖွေမှု မအောင်မြင်ပါ။ ခဏနေ ပြန်စမ်းပါ။"
    );
  }
});

console.log("NOVA BOT is running...");
