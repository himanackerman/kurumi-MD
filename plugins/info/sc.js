const handler = async (m, { conn }) => {
  const text = `Hai kak, source code Kurumi-MD tersedia di sini.

✿ *\`Source Code\`*
https://github.com/himanackerman/kurumi-MD`

  await conn.sendMessage(m.chat, {
    text
  }, { quoted: m })
}

handler.help = ['sc', 'script']
handler.tags = ['info']
handler.command = /^(sc|script)$/i

export default handler