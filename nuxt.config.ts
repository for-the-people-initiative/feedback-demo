export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  nitro: {
    preset: 'netlify',
  },
  runtimeConfig: {
    tursoUrl: process.env.TURSO_DATABASE_URL || '',
    tursoToken: process.env.TURSO_AUTH_TOKEN || '',
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
    telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
  },
  app: {
    head: {
      title: 'Feedback Demo — My Health Journey',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
    },
  },
})
