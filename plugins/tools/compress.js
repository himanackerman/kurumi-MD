import fs from 'fs'
import path from 'path'
import { tmpdir } from 'os'
import ff from 'fluent-ffmpeg'

// kompres gambar pakai ffmpeg (tanpa sharp)
let handler = async (m, { conn }) => {
    if (!m.quoted) return m.reply(`Reply gambar.`)

    let mime = m.quoted.mimetype || ''
    if (!mime.startsWith('image/')) return m.reply(`Yang direply harus gambar.`)

    let media = await m.quoted.download()
    let before = Buffer.byteLength(media)

    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    const input = path.join(tmpdir(), `${id}_in`)
    const output = path.join(tmpdir(), `${id}_out.jpg`)
    fs.writeFileSync(input, media)

    let result
    try {
        await new Promise((resolve, reject) => {
            ff(input)
                .on('error', reject)
                .on('end', resolve)
                .addOutputOptions([
                    '-vf', "scale='min(480,iw)':'min(480,ih)':force_original_aspect_ratio=decrease:flags=lanczos,unsharp=5:5:1.0:5:5:0.0",
                    '-frames:v', '1',
                    '-q:v', '15'
                ])
                .save(output)
        })
        result = fs.readFileSync(output)
    } catch (e) {
        console.error(e)
        return m.reply('❌ Gagal mengompres gambar.')
    } finally {
        fs.existsSync(input) && fs.unlinkSync(input)
        fs.existsSync(output) && fs.unlinkSync(output)
    }

    let after = Buffer.byteLength(result)

    await conn.sendMessage(
        m.chat,
        {
            image: result,
            caption: `Compressed\nBefore: ${(before / 1024).toFixed(1)} KB\nAfter: ${(after / 1024).toFixed(1)} KB`
        },
        { quoted: m }
    )
}

handler.command = /^compress$/i
handler.tags = ['tools']
handler.help = ['compress']

export default handler
