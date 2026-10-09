import webp from 'node-webpmux'
import fs from 'fs'
import os from 'os'
import path from 'path'
import crypto from 'crypto'

const tmp = ext => path.join(
  os.tmpdir(),
  `${crypto.randomBytes(6).toString('hex')}.${ext}`
)

async function addExif(media, packname, author) {
  const input = tmp('webp')
  const output = tmp('webp')

  try {
    await fs.promises.writeFile(input, media)

    const img = new webp.Image()

    const json = {
      'sticker-pack-id': 'https://github.com/DikaArdnt/Hisoka-Morou',
      'sticker-pack-name': packname,
      'sticker-pack-publisher': author,
      'emojis': ['']
    }

    const exifAttr = Buffer.from([
      0x49, 0x49, 0x2A, 0x00,
      0x08, 0x00, 0x00, 0x00,
      0x01, 0x00,
      0x41, 0x57, 0x07, 0x00,
      0x00, 0x00, 0x00, 0x00,
      0x16, 0x00, 0x00, 0x00
    ])

    const jsonBuff = Buffer.from(JSON.stringify(json), 'utf8')
    const exif = Buffer.concat([exifAttr, jsonBuff])

    exif.writeUIntLE(jsonBuff.length, 14, 4)

    await img.load(input)

    img.exif = exif

    await img.save(output)

    return await fs.promises.readFile(output)
  } finally {
    try {
      await fs.promises.unlink(input)
    } catch {}

    try {
      await fs.promises.unlink(output)
    } catch {}
  }
}

let handler = async (m, { conn, text }) => {
  if (!m.quoted) throw 'Quoted the sticker!'

  let [packname, ...author] = (text || '').split('|')
  author = author.join('|')

  let mime = m.quoted.mimetype || ''
  if (!/webp/.test(mime)) throw 'Reply sticker!'

  let img = await m.quoted.download()
  if (!img) throw 'Reply a sticker!'

  let stiker = await addExif(
    img,
    packname || '',
    author || ''
  )

  await conn.sendFile(
    m.chat,
    stiker,
    'wm.webp',
    '',
    m,
    false,
    { asSticker: true }
  )
}

handler.help = ['wm']
handler.tags = ['sticker']
handler.command = /^wm$/i

export default handler