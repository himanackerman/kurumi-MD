import fetch from 'node-fetch'

let handler = async (m, { conn, text }) => {
    if (m.quoted && m.quoted.text) {
        text = m.quoted.text || 'hai'
    } else if (!text && !m.quoted) {
        return m.reply('reply / masukan teks')
    }

    try {
        await m.react('🕒')

        const response = `https://aqul-brat.hf.space?text=${encodeURIComponent(text)}`

        const media = Buffer.from(
            await (await fetch(response)).arrayBuffer()
        )

        const exif = {
            packName: global.stickpack || global.namebot || 'Sticker Pack',
            packPublish: global.stickauth || global.author || 'Bot'
        }

        await conn.sendSticker(
            m.chat,
            media,
            m,
            exif
        )

        await m.react('✅')

    } catch (e) {
        await m.react('❌')
        throw e
    }
}

handler.help = ['brat <text>']
handler.tags = ['sticker']
handler.command = /^brat$/i
handler.limit = true
handler.register = false
handler.group = true

export default handler