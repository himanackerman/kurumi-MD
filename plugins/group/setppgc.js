const handler = async (m, { conn }) => {
  if (!m.isGroup) return m.reply('Hanya bisa di grup.')

  try {
    const q = m.quoted || m
    const mime = q.mimetype || q.msg?.mimetype

    if (!mime?.startsWith('image/')) {
      return m.reply('Reply gambar yang mau dijadikan PP grup.')
    }

    const buffer = await q.download()
    if (!buffer) throw 'Gagal download gambar!'

    const url = await Toolkit.toUrl(conn, buffer, 'image')

    await conn.updateProfilePicture(m.chat, { url })

    m.reply('Foto profil grup berhasil diubah.')
  } catch (e) {
    console.error(e)
    m.reply(`Gagal: ${e.message || e}`)
  }
}

handler.help = ['setppgc']
handler.tags = ['group']
handler.command = ['setppgc']
handler.owner = true

export default handler