import fs from 'fs'
import path from 'path'

const mediaDir = path.join(process.cwd(), 'media')

let handler = async (m, { conn, text, command }) => {
  if (!text) {
    return m.reply(`Contoh:\n.${command} nama_file`)
  }

  if (!fs.existsSync(mediaDir)) {
    fs.mkdirSync(mediaDir, { recursive: true })
  }

  let quoted = m.quoted

  if (!quoted) {
    return m.reply('Reply gambar atau audio yang ingin disimpan.')
  }

  try {
    let type
    let ext

    if (command === 'addimage') {
      if (!/image/.test(quoted.mtype || '')) {
        return m.reply('Yang direply harus berupa gambar.')
      }

      type = 'image'
      ext = '.jpg'
    }

    if (command === 'addaudio') {
      if (!/audio/.test(quoted.mtype || '')) {
        return m.reply('Yang direply harus berupa audio.')
      }

      type = 'audio'
      ext = '.mp3'
    }

    const name = text.trim().replace(/[\\/:*?"<>|]/g, '_')
    const filePath = path.join(mediaDir, name + ext)

    const buffer = await quoted.download()

    fs.writeFileSync(filePath, buffer)

    await m.reply(
      `Berhasil menyimpan ${type}.\n\n` +
      `❀ Nama : ${name + ext}\n` +
      `❀ Lokasi : media/${name + ext}`
    )

  } catch (e) {
    console.error(e)
    m.reply(`Gagal menyimpan media.\n${e.message}`)
  }
}

handler.help = ['addimage <nama>', 'addaudio <nama>']
handler.tags = ['owner']
handler.command = /^(addimage|addaudio)$/i
handler.owner = true

export default handler