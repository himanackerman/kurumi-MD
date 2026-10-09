import fs from 'fs'
import path from 'path'
import moment from 'moment-timezone'
import { prepareWAMessageMedia } from 'baileys'
import * as levelling from '../../lib/levelling.js'

moment.locale('id')

const cooldown = new Map()

const menuImage = path.join(process.cwd(), 'media/menu.jpg')
const menuAudio = path.join(process.cwd(), 'media/menu.mp3')

function formatTag(tag) {
  return tag
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
}

function ucapan() {
  const jam = moment.tz('Asia/Jakarta').hour()

  if (jam >= 4 && jam < 11) return 'Selamat Pagi'
  if (jam >= 11 && jam < 15) return 'Selamat Siang'
  if (jam >= 15 && jam < 18) return 'Selamat Sore'

  return 'Selamat Malam'
}

async function sendButtonMenu(conn, m, text, categories, usedPrefix, mentions = []) {
  const button = new Button(conn)
    .setBody(text)
    .setImage(fs.readFileSync(menuImage))
    .setContextInfo({
      mentionedJid: mentions
    })
    .addSelection('Pilih Menu', { icon: 'DEFAULT' })
    .makeSection('Semua Kategori')

  for (const tag of Object.keys(categories).sort()) {
    button.makeRow(
      '',
      formatTag(tag),
      `Menu kategori ${formatTag(tag)}`,
      `${usedPrefix}menu ${tag}`
    )
  }

  button
    .addReply(
      'All Menu',
      `${usedPrefix}menu all`,
      { icon: 'REVIEW' }
    )
    .addReply(
      'Owner',
      `${usedPrefix}owner`,
      { icon: 'DEFAULT' }
    )
    .setParams({
      limited_time_offer: {
        text: `${global.namebot}!`,
        url: 'https://github.com/himanackerman',
        copy_code: global.namebot.toLowerCase(),
        expiration_time: Date.now() + 3600000
      },
      bottom_sheet: {
        in_thread_buttons_limit: 1,
        divider_indices: [0, 1],
        list_title: 'List Menu',
        button_title: 'Pilih Menu'
      }
    })

  await button.send(m.chat, { quoted: m })
}

async function sendLinkMenu(conn, m, text, mentions = []) {
  const { imageMessage: image } = await prepareWAMessageMedia(
    {
      image: {
        url: menuImage
      }
    },
    {
      upload: conn.waUploadToServer,
      mediaTypeOverride: 'thumbnail-link'
    }
  )

  image.width = 1280
  image.height = 720

  const thumb = fs.readFileSync(menuImage)
  const invisible = '\u200B'.repeat(400)

  await conn.sendMessage(
    m.chat,
    {
      text: `https://github.com/himanackerman/kurumi-MD${invisible}\n\n${text}`,
      mentions,
      linkPreview: {
        'matched-text': 'https://github.com/himanackerman/kurumi-MD',
        title: 'Kurumi MD',
        description: 'Menu Kurumi Multi Device',
        previewType: 0,
        jpegThumbnail: thumb,
        highQualityThumbnail: image,
        linkPreviewMetadata: {
          linkMediaDuration: 0,
          socialMediaPostType: 4
        }
      },
      favicon: {
        url: menuImage
      }
    },
    {
      quoted: m
    }
  )
}

let handler = async (m, { conn, usedPrefix, text, isOwner }) => {
  let user = global.db.data.users[m.sender]

  if (!user) {
    user = global.db.data.users[m.sender] = {
      limit: 10,
      exp: 0,
      level: 0,
      role: 'Newbie',
      premiumTime: 0
    }
  }

  const who = m.sender
  const name = `@${who.split('@')[0]}`

  const exp = user.exp
  const level = user.level
  const role = user.role

  const { max } = levelling.xpRange(
    level,
    global.multiplier || 1
  )

  const limit = isOwner
    ? '∞'
    : user.premiumTime > 0
    ? 'Unlimited'
    : `${user.limit}`

  const plugins = Object.values(global.plugins)
    .filter(p => !p.disabled)

  const categories = {}

  for (const plugin of plugins) {
    const helps = Array.isArray(plugin.help)
      ? plugin.help
      : plugin.help
      ? [plugin.help]
      : []

    const tags = Array.isArray(plugin.tags)
      ? plugin.tags
      : plugin.tags
      ? [plugin.tags]
      : []

    for (const tag of tags) {
      if (!tag) continue

      if (!categories[tag]) {
        categories[tag] = []
      }

      categories[tag].push({
        helps,
        limit: !!plugin.limit,
        premium: !!plugin.premium,
        prefix: !!plugin.customPrefix
      })
    }
  }

  const menuType = text?.toLowerCase().trim()

  const caption = `❀  *𝘒𝘜𝘙𝘜𝘔𝘐 𝘔𝘜𝘓𝘛𝘐 𝘋𝘌𝘝𝘐𝘊𝘌*  ❀
${ucapan()} ${name}

Halo aku Kurumi, siap bantu kamu hari ini ✨

♡ Role : ${role}
♡ Level : ${level}
♡ XP : ${exp}/${max}
♡ Limit : ${limit}

Keterangan:
🄻 = Limit
🄿 = Premium`

  if (!menuType) {
    await sendButtonMenu(
      conn,
      m,
      caption,
      categories,
      usedPrefix,
      [who]
    )
  } else if (menuType === 'all') {
    let menuText = caption + '\n\n'

    for (const tag of Object.keys(categories).sort()) {
      menuText += `\n❀ ${formatTag(tag)} ❀\n`

      for (const item of categories[tag]) {
        for (const cmd of item.helps) {
          const premium = item.premium ? ' 🄿' : ''
          const lim = item.limit ? ' 🄻' : ''
          const prefix = item.prefix ? '' : usedPrefix

          menuText += `⌬ ${prefix + cmd}${premium}${lim}\n`
        }
      }
    }

    await sendLinkMenu(
      conn,
      m,
      menuText.trim(),
      [who]
    )
  } else if (categories[menuType]) {
    let menuText = `❀ ${formatTag(menuType)} ❀\n`

    for (const item of categories[menuType]) {
      for (const cmd of item.helps) {
        const premium = item.premium ? ' 🄿' : ''
        const lim = item.limit ? ' 🄻' : ''
        const prefix = item.prefix ? '' : usedPrefix

        menuText += `\n⌬ ${prefix + cmd}${premium}${lim}`
      }
    }

    await sendLinkMenu(
      conn,
      m,
      menuText.trim(),
      []
    )
  } else {
    await conn.sendMessage(
      m.chat,
      {
        text: `Menu *${text}* tidak ditemukan.\n\nKetik *${usedPrefix}menu* untuk melihat daftar menu.`
      },
      {
        quoted: m
      }
    )
  }

  const last = cooldown.get(m.sender) || 0

  if (Date.now() - last > 60000) {
    cooldown.set(m.sender, Date.now())

    await conn.sendFile(
      m.chat,
      menuAudio,
      'menu.mp3',
      '',
      m,
      true,
      {
        mimetype: 'audio/mp4',
        ptt: true
      }
    )
  }
}

handler.help = ['menu']
handler.tags = ['main']
handler.command = /^(menu|help|perintah)$/i

export default handler