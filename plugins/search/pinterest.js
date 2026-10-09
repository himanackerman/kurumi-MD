import fetch from 'node-fetch'

async function pinterestApi(query) {
  try {
    const res = await fetch(
      `https://api.nexray.eu.cc/search/pinterest?q=${encodeURIComponent(query)}`
    )

    const data = await res.json()

    if (!data?.status) return []

    return data.result
      .map((v, i) => ({
        title: v.grid_title || `Gambar ${i + 1}`,
        image: v.images_url
      }))
      .filter(v => v.image)

  } catch (e) {
    console.log('Pinterest Error:', e)
    return []
  }
}

const handler = async (m, { conn, text }) => {
  if (!text) {
    return m.reply('✨ Mau cari apa di Pinterest?')
  }

  try {
    const results = await pinterestApi(text)

    if (!results.length) {
      return m.reply('❌ Tidak ada hasil ditemukan')
    }

    const items = results.slice(0, 10)

    const sendSingle = async (item) => {
      await conn.sendMessage(
        m.chat,
        {
          image: { url: item.image },
          caption:
`— pinterest search —

❀ title :
${item.title}

❀ image :
${item.image}`
        },
        { quoted: m }
      )
    }

    if (items.length === 1) {
      await sendSingle(items[0])
      return
    }

    try {
      await conn.sendAlbum(
        m.chat,
        items.map(item => ({
          url: item.image
        })),
        {
          delay: 300,
          quoted: m
        }
      )
    } catch (e) {
      console.error('Album Error:', e)

      for (const item of items) {
        await sendSingle(item).catch(() => {})
      }
    }

  } catch (e) {
    console.log(e)
    m.reply('❌ Gagal mengambil hasil Pinterest.')
  }
}

handler.command = /^(pinterest|pin)$/i
handler.help = ['pinterest <query>']
handler.tags = ['internet']
handler.register = false
handler.limit = true

export default handler