import { chatgpt } from '../../lib/scrape/chatgpt.js'

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
      `— chatgpt prompt —\n\n` +
      `❀ usage : ${usedPrefix + command} <pertanyaan / pesan>\n` +
      `❀ example : ${usedPrefix + command} Siapa penemu listrik?`
    )
  }

  await m.react('🕒')

  conn.chatgptSessions = conn.chatgptSessions || {}
  const sessionId = m.sender

  try {
    const session = conn.chatgptSessions[sessionId] || {}

    const result = await chatgpt(
      text.trim(),
      session.auth || null,
      session.chatId || null
    )

    if (!result.response) {
      throw new Error('Tidak mendapat respon dari ChatGPT.')
    }

    conn.chatgptSessions[sessionId] = {
      auth: result.auth,
      chatId: result.chatId
    }

    const response = result.response.trim()

    await conn.sendMessage(
      m.chat,
      { text: response },
      { quoted: m }
    )

  } catch (e) {
    console.error(e)
    m.reply(`❌ Error: ${e.message || e}`)
  }
}

handler.help = ['chatgpt']
handler.tags = ['ai']
handler.command = /^(chatgpt|ai)$/i
handler.limit = true
handler.register = false

export default handler