import yts from 'yt-search'

let handler = async (m, { text, usedPrefix, command }) => {
  if (!text) {
    throw `Contoh:\n${usedPrefix + command} dj 30 detik`
  }

  await m.react('✨')

  try {
    const search = await yts(text)
    const videos = search.videos.slice(0, 10)

    if (!videos.length) {
      throw 'Video tidak ditemukan'
    }

    const result = videos.map((v, i) => {
      return `*${i + 1}. ${v.title}*

👤 ${v.author?.name || '-'}
⏱️ ${v.timestamp || '-'} • 👀 ${v.views?.toLocaleString('id-ID') || 0}
🔗 ${v.url}`
    }).join('\n\n━━━━━━━━━━━━━━\n\n')

    await m.reply(
      `🔎 *YouTube Search*

Hasil pencarian untuk: *${text}*

${result}`
    )

  } catch (e) {
    console.error(e)
    throw `Gagal mencari YouTube.\n${e.message || e}`
  }
}

handler.help = ['yts <query>']
handler.tags = ['search']
handler.command = /^yts$/i
handler.limit = true

export default handler