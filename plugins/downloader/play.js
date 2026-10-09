import fetch from 'node-fetch'
import yts from 'yt-search'
import { prepareWAMessageMedia } from 'baileys'
import { ytmp3 } from '../../lib/scrape/youtube.js'

let handler = async (
  m,
  { conn, text, usedPrefix, command }
) => {
  if (!text) {
    throw `Contoh:\n${usedPrefix + command} chase atlantic`
  }

  await m.react('✨')

  let search = await yts(text)
  let vid = search.videos[0]

  if (!vid) throw 'Lagu tidak ditemukan'

  let caption = `
— youtube play —

❀ title :
${vid.title}

❀ author : ${vid.author.name}
❀ duration : ${vid.timestamp}

❀ views : ${vid.views.toLocaleString('id-ID')}
❀ upload : ${vid.ago}

❀ status : otw kirim audio...
`.trim()

  const { imageMessage: image } = await prepareWAMessageMedia(
    {
      image: { url: vid.thumbnail }
    },
    {
      upload: conn.waUploadToServer,
      mediaTypeOverride: 'thumbnail-link'
    }
  )

  image.width = 1280
  image.height = 720

  const thumb = Buffer.from(
    await (await fetch(vid.thumbnail)).arrayBuffer()
  )

  const invisible = '\u200B'.repeat(400)

  await conn.sendMessage(
    m.chat,
    {
      text: `https://youtu.be/${vid.videoId}${invisible}\n\n${caption}`,
      linkPreview: {
        'matched-text': `https://youtu.be/${vid.videoId}`,
        title: vid.title,
        description: `${vid.author.name} • ${vid.timestamp}`,
        previewType: 0,
        jpegThumbnail: thumb,
        highQualityThumbnail: image,
        linkPreviewMetadata: {
          linkMediaDuration: vid.seconds,
          socialMediaPostType: 4
        }
      },
      favicon: {
        url: vid.thumbnail
      }
    },
    { quoted: m }
  )

  try {
    const res = await ytmp3(vid.url, '128kbps')

    if (!res?.url) {
      throw new Error('Audio tidak ditemukan')
    }

    const sizeMB = Number(res.size || 0) / 1024 / 1024

    if (sizeMB > 50) {
      await conn.sendMessage(
        m.chat,
        {
          document: {
            url: res.url
          },
          mimetype: 'audio/mpeg',
          fileName: `${res.title || vid.title}.mp3`
        },
        { quoted: m }
      )
    } else {
      await conn.sendMessage(
        m.chat,
        {
          audio: {
            url: res.url
          },
          mimetype: 'audio/mpeg',
          fileName: `${res.title || vid.title}.mp3`
        },
        { quoted: m }
      )
    }
  } catch (e) {
    console.error(e)
    throw `Gagal mengambil audio.\n${e.message}`
  }
}

handler.help = ['play']
handler.tags = ['downloader']
handler.command = /^play$/i
handler.limit = true

export default handler