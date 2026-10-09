import fs from 'fs'

let handler = async (m, { conn }) => {
  try {
    await m.react('📊')

    let totalFitur = Object.values(global.plugins)
      .filter(v =>
        v.help &&
        v.tags &&
        !v.disabled
      )
      .length

    let totalCommand = Object.values(global.plugins)
      .map(v => v.command)
      .filter(v => v)
      .map(v => Array.isArray(v) ? v.length : 1)
      .reduce((a, b) => a + b, 0)

    const urlA = 'https://github.com/himanackerman'

    const teks = `*Total Fitur*

• Feature : ${totalFitur}
• Command : ${totalCommand}`

    await conn.sendMessage(m.chat, {
      text: `${urlA}\n\n${teks}`,
      linkPreview: {
        'matched-text': urlA,
        title: 'Total Fitur',
        description: `Features: ${totalFitur} • Commands: ${totalCommand}`,
        previewType: 0,
        jpegThumbnail: fs.readFileSync('./media/thumbnail.jpg')
      }
    }, { quoted: m })

    await m.react('✅')

  } catch (e) {
    console.log(e)
    m.reply('...error.')
  }
}

handler.help = ['totalfitur']
handler.tags = ['info']
handler.command = /^totalfitur$/i
handler.limit = false

export default handler