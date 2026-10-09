import { ytmp3 } from '../../lib/scrape/youtube.js'

const handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
      `Contoh:\n${usedPrefix + command} https://youtu.be/xxxxxxxxxxx`
    )
  }

  const url = text.trim()

  if (!/(youtube\.com|youtu\.be)/i.test(url)) {
    return m.reply('Link YouTube tidak valid.')
  }

  try {
    await m.react('🕒')

    const result = await ytmp3(url, '128kbps')

    if (!result?.url) {
      throw new Error('Audio tidak ditemukan.')
    }

    await conn.sendMessage(
      m.chat,
      {
        audio: { url: result.url },
        mimetype: 'audio/mpeg',
        fileName: `${result.title || 'youtube'}.mp3`
      },
      { quoted: m }
    )
  } catch (e) {
    console.error(e)
    m.reply(`Gagal mengunduh audio YouTube.\n${e.message}`)
  }
}

handler.help = ['ytmp3 <url>']
handler.tags = ['downloader']
handler.command = /^(ytmp3|yta)$/i
handler.limit = true
handler.register = false

export default handler