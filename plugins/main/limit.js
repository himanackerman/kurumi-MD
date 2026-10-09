let handler = async (m, { conn }) => {
  let who = m.isGroup
    ? (m.mentionedJid[0] ? m.mentionedJid[0] : m.sender)
    : m.sender

  if (typeof global.db.data.users[who] == 'undefined')
    throw '❌ User tidak ditemukan'

  let user = global.db.data.users[who]

  const isDeveloper = global.owner?.some(v => {
    if (Array.isArray(v)) return who.includes(v[0])
    return who.includes(v)
  })

  let limit =
    isDeveloper
      ? '∞ Unlimited'
      : user.premiumTime >= 1
      ? '∞ Unlimited'
      : user.limit

  let status =
    isDeveloper
      ? 'Developer'
      : user.premiumTime >= 1
      ? 'Premium'
      : user.level >= 1000
      ? 'Elite'
      : 'Free User'

  let username = user.registered ? user.name : conn.getName(who)

  let teks = `*${global.namebot}*\n\n` +
    `*Limit Information*\n` +
    `• Username : ${username}\n` +
    `• Status : ${status}\n` +
    `• Limit : ${limit}`

  await conn.sendMessage(m.chat, { text: teks }, { quoted: m })
}

handler.help = ['limit [@user]']
handler.tags = ['main']
handler.command = /^limit$/i
handler.limit = false

export default handler