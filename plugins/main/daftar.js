import { createHash } from 'crypto'

const Reg = /^\s*(.+?)\s*[^A-Za-z0-9]*\s*(\d+)\s*$/i

let handler = async function (m, { conn, text, usedPrefix }) {
  const user = global.db.data.users[m.sender]

  let pp
  try {
    pp = await conn.profilePictureUrl(m.sender, 'image')
  } catch {
    pp = 'https://i.ibb.co/2WzLyGk/profile.jpg'
  }

  if (user.registered) {
    throw `❀ Kamu sudah terdaftar.\nGunakan *${usedPrefix}unreg* untuk daftar ulang.`
  }

  const exampleName = (
    m.pushName ||
    await conn.getName(m.sender) ||
    'Nama'
  )
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()

  if (!text || !Reg.test(text)) {
    return m.reply(`❀ Masukkan *Nama dan Umur*

Contoh:
${usedPrefix}daftar ${exampleName} 17`)
  }

  let [, name, age] = text.match(Reg)

  name = name.trim()
  age = parseInt(age)

  if (!name) throw '❀ Nama tidak boleh kosong.'
  if (name.length > 30) throw '❀ Nama maksimal 30 karakter.'
  if (isNaN(age)) throw '❀ Umur tidak valid.'
  if (age < 10) throw '❀ Umur belum mencukupi.'
  if (age > 60) throw '❀ Umur terlalu tinggi.'

  user.name = name
  user.age = age
  user.regTime = Date.now()
  user.registered = true

  const sn = createHash('md5').update(m.sender).digest('hex')
  const totalUser = Object.values(global.db.data.users)
    .filter(v => v.registered).length

  const textResult = `
❀ *Registrasi Berhasil*

❀ Nama : ${name}
❀ Umur : ${age} Tahun
❀ Status : Aktif
❀ Serial : ${sn}

❀ Kamu adalah user ke-${totalUser}
`.trim()

  const imagePayload = Buffer.isBuffer(pp)
    ? { image: pp }
    : { image: { url: pp } }

  await conn.sendMessage(
    m.chat,
    {
      ...imagePayload,
      caption: textResult
    },
    { quoted: m }
  )
}

handler.help = ['daftar']
handler.tags = ['xp']
handler.command = /^(daftar|verify|reg(ister)?)$/i

export default handler