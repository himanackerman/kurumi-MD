import axios from 'axios'

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) {
        return m.reply(`Contoh penggunaan:
${usedPrefix + command} Halo hilman`)
    }

    try {
        await m.react('🕒')

        const url = `${global.APIs.deline}/maker/cewekbrat?text=${encodeURIComponent(text)}`
        const { data } = await axios.get(url, {
            responseType: 'arraybuffer'
        })

        const exif = {
            packName: global.stickpack || global.namebot || 'Sticker Pack',
            packPublish: global.stickauth || global.author || 'Bot'
        }

        await conn.sendSticker(m.chat, data, m, exif)
        await m.react('✅')

    } catch (e) {
        await m.react('❌')
        console.error(e)
        m.reply('Gagal membuat sticker cewek brat.')
    }
}

handler.help = ['cewekbrat <teks>']
handler.tags = ['maker']
handler.command = /^cewekbrat$/i
handler.limit = true

export default handler