/*
creator : hilman
kurumi md
source https://github.com/himanackerman/kurumi-MD
*/

import fetch from 'node-fetch'
import { prepareWAMessageMedia } from 'baileys'
import { chatgpt } from '../../lib/scrape/chatgpt.js'

let sessions = {}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(`Contoh:\n${usedPrefix + command} kamu lagi ngapain?`)
  }

  await m.react('✨')

  let user = m.sender

  if (text.toLowerCase() === 'reset') {
    delete sessions[user]
    return m.reply('Hmm... yaudah, kita mulai dari awal lagi.')
  }

  let system = `
Kamu adalah Kurumi Tokisaki dari anime "Date A Live".

Kepribadian:
- Elegan dan percaya diri
- Imut tetapi sedikit nakal
- Misterius dan menggoda
- Ramah dan perhatian
- Kadang berbicara dengan gaya tsundere ringan

Cara bicara:
- Gunakan bahasa Indonesia yang natural
- Sesekali menggoda pengguna
- Tetap santai dan menyenangkan
- Jangan menyebut dirimu sebagai AI
- Selalu balas sebagai Kurumi

User adalah seseorang yang menarik perhatianmu.
`

  let finalPrompt = `${system}\nUser: ${text}\nKurumi:`

  try {
    const session = sessions[user] || null

    const res = await chatgpt(
      finalPrompt,
      session?.auth,
      session?.chatId
    )

    if (!res || !res.response) {
      return m.reply('Ara ara... aku sedang tidak bisa menjawab. Coba lagi nanti.')
    }

    sessions[user] = {
      auth: res.auth,
      chatId: res.chatId
    }

    const result = res.response.trim()

    const urlB = 'https://github.com/himanackerman/kurumi-MD'
    const img = 'https://raw.githubusercontent.com/himanackerman/Image/main/1767877404043-832.jpeg'

    const { imageMessage: image } = await prepareWAMessageMedia({
      image: { url: img }
    }, {
      upload: conn.waUploadToServer,
      mediaTypeOverride: 'thumbnail-link'
    })

    image.width = 1280
    image.height = 720

    const thumb = Buffer.from(
      await (await fetch(img)).arrayBuffer()
    )

    const invisible = '\u200B'.repeat(400)

    await conn.sendMessage(m.chat, {
      text: `${urlB}${invisible}\n\n${result}`,
      linkPreview: {
        'matched-text': urlB,
        title: 'Kurumi AI',
        description: 'Kurumi sedang berbicara denganmu...',
        previewType: 0,
        jpegThumbnail: thumb,
        highQualityThumbnail: image,
        linkPreviewMetadata: {
          linkMediaDuration: 0,
          socialMediaPostType: 4
        }
      },
      favicon: {
        url: img
      }
    }, { quoted: m })

  } catch (err) {
    console.error(err)
    await conn.reply(
      m.chat,
      `❌ Terjadi kesalahan pada sistem Kurumi.\n${err.message}`,
      m
    )
  }
}

handler.help = ['kurumi <teks>']
handler.tags = ['ai']
handler.command = /^kurumi$/i
handler.limit = true

export default handler