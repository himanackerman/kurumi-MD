import axios from 'axios'

let handler = async (m, { conn, args }) => {
  const text = args.join(' ') || (m.quoted && m.quoted.text)

  if (!text) {
    return m.reply(`✨ Masukin teks dong!
Contoh: .bratvid halo hilman`)
  }

  try {
    const url = `https://brat.siputzx.my.id/gif?text=${encodeURIComponent(text)}`

    const buffer = (
      await axios.get(url, {
        responseType: 'arraybuffer'
      })
    ).data

    const exif = {
      packName: 'Sticker',
      packPublish: 'ᴋᴜʀᴜᴍɪ ᴍᴅ ʙy ʜɪʟᴍᴀɴ'
    }

    await conn.sendSticker(
      m.chat,
      buffer,
      m,
      exif
    )

  } catch (e) {
    console.error(e)
    m.reply('yahh error')
  }
}

handler.help = ['bratvid <teks>']
handler.tags = ['sticker']
handler.command = /^bratvid$/i
handler.limit = true

export default handler