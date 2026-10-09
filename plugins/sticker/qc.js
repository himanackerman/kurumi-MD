import axios from 'axios'

let handler = async (m, { conn, text, usedPrefix, command }) => {
    try {
        let q = m.quoted ? m.quoted : m
        let txt = text || (typeof q.text == 'string' ? q.text : '')

        if (!txt) {
            throw `Example: ${usedPrefix + command} halo`
        }

        let avatar = await conn.profilePictureUrl(
            q.sender,
            'image'
        ).catch(() => 'https://i.ibb.co/2WzLyGk/profile.jpg')

        const req = await fakechat(
            txt,
            q.name || 'User',
            avatar
        )

        const exif = {
            packName: global.stickpack || global.namebot || 'Sticker',
            packPublish: global.stickauth || global.author || 'Bot'
        }

        await conn.sendSticker(
            m.chat,
            req,
            m,
            exif
        )

    } catch (e) {
        console.error(e)
        throw e
    }
}

handler.help = ['qc']
handler.tags = ['sticker']
handler.command = /^(fc|fakechat|qc)$/i
handler.limit = true
handler.onlyprem = true

export default handler

async function fakechat(text, name, avatar) {
    const body = {
        type: 'quote',
        format: 'webp',
        backgroundColor: '#FFFFFF',
        width: 512,
        height: 512,
        scale: 2,
        messages: [{
            avatar: true,
            from: {
                first_name: name,
                language_code: 'en',
                name,
                photo: {
                    url: avatar
                }
            },
            text,
            replyMessage: {}
        }]
    }

    const res = await axios.post(
        'https://bot.lyo.su/quote/generate',
        body
    )

    return Buffer.from(
        res.data.result.image,
        'base64'
    )
}