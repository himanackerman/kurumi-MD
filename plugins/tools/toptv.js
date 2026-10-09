let handler = async (m, { conn }) => {
  const q = m.quoted || m
  const mime = (q.msg || q).mimetype || ''

  if (!mime.startsWith('video/')) {
    throw 'Reply video yang ingin dijadikan PTV!'
  }

  const video = await q.download()

  await conn.sendMessage(
    m.chat,
    {
      video,
      ptv: true
    },
    { quoted: m }
  )
}

handler.help = ['toptv']
handler.tags = ['tools']
handler.command = /^toptv$/i
handler.limit = true

export default handler