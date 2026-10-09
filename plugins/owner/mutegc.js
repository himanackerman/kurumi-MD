let handler = async (m, { command }) => {
  const isMute = /^mutegc$/i.test(command)
  const chat = (global.db.data.chats[m.chat] ||= {})

  if (!!chat.mutegc === isMute)
    return m.reply(`Grup sudah ${isMute ? 'mute' : 'unmute'}.`)

  chat.mutegc = isMute
  await global.db.write?.().catch(() => null)

  m.reply(isMute
    ? 'Grup berhasil di-mute.'
    : 'Grup berhasil di-unmute.'
  )
}

handler.help = ['mutegc', 'unmutegc']
handler.tags = ['owner']
handler.command = /^(mutegc|unmutegc)$/i
handler.owner = true
handler.group = true

export default handler