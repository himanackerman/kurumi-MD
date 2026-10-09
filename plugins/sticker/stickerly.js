import axios from 'axios'

const baseURL = 'https://api.sticker.ly/v4'

if (!global.stickerlySession) {
  global.stickerlySession = {}
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
  if (!args[0]) {
    return m.reply(
      `Contoh pemakaian:\n` +
      `• ${usedPrefix + command} blue archive\n` +
      `• ${usedPrefix + command} 1`
    )
  }

  const firstArg = args[0]
  const isNumber = /^\d+$/.test(firstArg)
  const session = global.stickerlySession[m.sender]

  if (isNumber && session) {
    const idx = parseInt(firstArg) - 1
    const pack = session[idx]

    if (!pack) {
      return m.reply('Nomor pack tidak valid.')
    }

    delete global.stickerlySession[m.sender]

    await m.reply(
      `Mengambil stiker dari *${pack.name}*...\nTunggu sebentar.`
    )

    try {
      const match = pack.shareUrl.match(/\/s\/([^\/\?#]+)/)

      if (!match) {
        return m.reply('Gagal membaca URL sticker pack.')
      }

      const { data } = await axios.get(
        `${baseURL}/stickerPack/${match[1]}?needRelation=true`,
        {
          headers: {
            'user-agent': 'androidapp.stickerly/3.17.0',
            'content-type': 'application/json'
          }
        }
      )

      const stickers = data.result.stickers || []
      const prefix = data.result.resourceUrlPrefix

      if (!stickers.length) {
        return m.reply('Tidak ada stiker ditemukan.')
      }

      let sent = 0

      for (const s of stickers) {
        if (s.isAnimated) continue

        const url = prefix + s.fileName

        try {
          const img = await axios.get(url, {
            responseType: 'arraybuffer'
          })

          const buffer = Buffer.from(img.data)

          const exif = {
            packName: global.stickpack || global.namebot || 'Sticker',
            packPublish: global.stickauth || global.author || 'Bot'
          }

          await conn.sendSticker(
            m.chat,
            buffer,
            m,
            exif
          )

          sent++

          await new Promise(
            resolve => setTimeout(resolve, 3000)
          )

        } catch (e) {
          console.log(
            'Gagal kirim sticker:',
            e?.message || e
          )
        }
      }

      if (!sent) {
        return m.reply(
          'Tidak ada stiker static yang bisa dikirim.'
        )
      }

      await m.reply(
        `✔ Selesai, terkirim ${sent} stiker dari *${pack.name}*.`
      )

    } catch (err) {
      console.log(err)
      m.reply('Gagal mengambil detail pack.')
    }

    return
  }

  const query = args.join(' ')

  if (!query) {
    return m.reply('Masukkan kata kunci pencarian.')
  }

  try {
    const { data } = await axios.post(
      `${baseURL}/stickerPack/smartSearch`,
      {
        keyword: query,
        enabledKeywordSearch: true,
        filter: {
          extendSearchResult: false,
          sortBy: 'RECOMMENDED',
          languages: ['ALL'],
          minStickerCount: 5,
          searchBy: 'ALL',
          stickerType: 'ALL'
        }
      },
      {
        headers: {
          'user-agent': 'androidapp.stickerly/3.17.0',
          'content-type': 'application/json'
        }
      }
    )

    const packs = data?.result?.stickerPacks || []

    if (!packs.length) {
      return m.reply('Tidak ada pack ditemukan.')
    }

    global.stickerlySession[m.sender] = packs

    let teks = `*StickerLy Search: ${query}*\n\n`

    packs.slice(0, 10).forEach((p, i) => {
      teks += `*${i + 1}.* ${p.name}\n`
      teks += `Author : ${p.authorName}\n`
      teks += `Stickers: ${p.resourceFiles.length}\n`
      teks += `${p.shareUrl}\n\n`
    })

    teks +=
      `Pilih dengan cara ketik:\n` +
      `*${usedPrefix + command} nomor*\n` +
      `Contoh: *${usedPrefix + command} 1*`

    await m.reply(teks)

  } catch (e) {
    console.log(e)
    m.reply('Gagal mencari pack.')
  }
}

handler.help = [
  'stly <query/nomor>',
  'stickerly <query/nomor>'
]

handler.tags = ['sticker']
handler.command = /^(stly|stickerly)$/i
handler.limit = true

export default handler