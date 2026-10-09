import fs from 'fs'
import path from 'path'
import { execFile } from 'child_process'
import { promisify } from 'util'

const execFileAsync = promisify(execFile)

const handler = async (m, { conn }) => {
  try {
    const root = process.cwd()
    const tmpDir = path.join(root, 'tmp')
    const tmpFile = path.join(tmpDir, 'file')

    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true })
    if (!fs.existsSync(tmpFile)) fs.writeFileSync(tmpFile, 'tmp active')

    await m.reply('✨ sedang membuat backup...')

    const date = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Jakarta'
    })

    const safeDate = date.replace(/\s+/g, '-')
    const backupName = `Kurumi-MD-${safeDate}.zip`
    const backupPath = path.join(root, backupName)

    await execFileAsync('zip', [
      '-r',
      '-9',
      backupPath,
      '.',
      '-x',
      'node_modules/*',
      'sessions/*',
      '.npm/*',
      'core/*',
      'tmp/*',
      '*.zip'
    ], {
      cwd: root
    })

    const stat = fs.statSync(backupPath)
    const size = (stat.size / 1024 / 1024).toFixed(2)

    const owner = global.owner?.[0]?.[0]
      ? global.owner[0][0] + '@s.whatsapp.net'
      : m.sender

    const caption = `✨ Backup Code Bot

📁 File: ${backupName}
📦 Size: ${size} MB
📅 ${date}`

    await conn.sendFile(owner, backupPath, backupName, caption, m)

    if (owner !== m.chat) {
      await m.reply('✅ backup berhasil dikirim ke owner')
    }

    if (fs.existsSync(backupPath)) {
      fs.unlinkSync(backupPath)
    }

  } catch (e) {
    console.error(e)
    await m.reply('❌ backup gagal:\n' + e.message)
  }
}

handler.help = ['backup']
handler.tags = ['owner']
handler.command = /^backup$/i
handler.owner = true

export default handler