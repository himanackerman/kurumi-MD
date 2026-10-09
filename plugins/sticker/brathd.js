import fetch from 'node-fetch'

let handler = async (m, { conn, text }) => {
    if (m.quoted && m.quoted.text) {
        text = m.quoted.text || 'hai'
    } else if (!text) {
        return m.reply('Reply atau masukkan teks!')
    }

    try {
        await m.react('🕒')

        const response = `https://api-faa.my.id/faa/brathd?text=${encodeURIComponent(text)}`

        const media = Buffer.from(
            await (await fetch(response)).arrayBuffer()
        )

        const exif = {
            packName: 'Sticker',
            packPublish: 'ᴋᴜʀᴜᴍɪ ᴍᴅ ʙy ʜɪʟᴍᴀɴ'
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

handler.help = ['brathd <text>']
handler.tags = ['sticker']
handler.command = /^brathd$/i
handler.limit = true
handler.register = false
handler.group = false

export default handler