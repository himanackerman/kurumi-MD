import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, isROwner, usedPrefix, command, text }) => {
  if (!isROwner) return
  if (!text) throw `uhm.. where the text?\n\nexample:\n${usedPrefix + command} main/menu`

  await m.reply(global.wait)

  let ar = Object.keys(global.plugins)
  let ar1 = ar.map(v => v.replace('.js', ''))

  if (!ar1.includes(text)) {
    let list = ar1.map(v => `• ${v}`).join('\n')
    return m.reply(
      `❌ *Plugin Tidak Ditemukan*\n\n` +
      `📦 *Daftar Plugin:*\n${list}`
    )
  }

  let code
  try {
    code = fs.readFileSync(path.join(process.cwd(), 'plugins', text + '.js'), 'utf-8')
  } catch (e) {
    return m.reply(`❌ Gagal membaca plugin:\n${e.message}`)
  }

  await conn.sendMessage(m.chat, { text: code.trim() }, { quoted: m })
}

handler.help = ['getplugin']
handler.tags = ['owner']
handler.command = /^(getplugin|gp)$/i
handler.rowner = true

export default handler