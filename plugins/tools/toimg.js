import fs from 'fs'
import path from 'path'
import { tmpdir } from 'os'
import ff from 'fluent-ffmpeg'

// sticker (webp) -> png pakai ffmpeg (tanpa sharp)
let handler = async (m, { conn, usedPrefix, command }) => {
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || ''

    if (!/webp/.test(mime)) {
        return m.reply(
`✨ *TOIMAGE ENGINE*
Reply sticker untuk dikonversi menjadi gambar

Contoh:
${usedPrefix + command}`
        )
    }

    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    const inputPath = path.join(tmpdir(), `${id}_sticker.webp`)
    const outputPath = path.join(tmpdir(), `${id}_toimg.png`)

    try {
        const buffer = await q.download()

        // sticker animasi tidak bisa di-decode ffmpeg
        if (buffer.includes('ANIM')) {
            return m.reply('❌ Sticker animasi tidak bisa diubah jadi gambar, coba sticker biasa.')
        }

        fs.writeFileSync(inputPath, buffer)

        await new Promise((resolve, reject) => {
            ff(inputPath)
                .on('error', reject)
                .on('end', resolve)
                .addOutputOptions(['-frames:v', '1'])
                .save(outputPath)
        })

        await conn.sendMessage(m.chat, {
            image: fs.readFileSync(outputPath),
            caption: '✨ Sticker berhasil dikonversi menjadi gambar'
        }, { quoted: m })
    } catch (err) {
        console.error(err)
        return m.reply('❌ Gagal mengubah sticker menjadi gambar.')
    } finally {
        fs.existsSync(inputPath) && fs.unlinkSync(inputPath)
        fs.existsSync(outputPath) && fs.unlinkSync(outputPath)
    }
}

handler.help = ['toimg <reply sticker>']
handler.tags = ['tools']
handler.command = /^(toimg|sticker2img|stikertoimg)$/i
handler.limit = true

export default handler
