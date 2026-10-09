import { ytmp4 } from '../../lib/scrape/youtube.js'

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

    const result = await ytmp4(url)

    if (!result?.url) {
      throw new Error('Video tidak ditemukan.')
    }

    await conn.sendMessage(
      m.chat,
      {
        video: { url: result.url },
        mimetype: 'video/mp4',
        fileName: `${result.title || 'youtube'}.mp4`,
        caption: `❀ ${result.title || 'YouTube'}\n❀ Quality : ${result.quality}`
      },
      { quoted: m }
    )
  } catch (e) {
    console.error(e)
    m.reply(`Gagal mengunduh video YouTube.\n${e.message}`)
  }
}

handler.help = ['ytmp4 <url>']
handler.tags = ['downloader']
handler.command = /^(ytmp4|ytv)$/i
handler.limit = true
handler.register = false

export default handler