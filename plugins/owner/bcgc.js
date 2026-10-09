const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

const handler = async (m, { conn, text, isOwner }) => {
  if (!isOwner) {
    return m.reply('Khusus owner bot.')
  }

  if (!text?.trim()) {
    return m.reply(
      'Masukkan pesan.\n\n' +
      'Contoh:\n' +
      '.broadcast Halo semuanya!'
    )
  }

  try {
    const groups = await conn.groupFetchAllParticipating()
    const groupIds = Object.keys(groups)

    if (!groupIds.length) {
      return m.reply('Bot belum tergabung di grup mana pun.')
    }

    let success = 0
    let failed = 0

    for (const jid of groupIds) {
      try {
        const metadata = groups[jid]

        const participants = metadata.participants
          .map(p => p.id)
          .filter(Boolean)

        if (!participants.length) {
          failed++
          continue
        }

        await conn.sendMessage(jid, {
          text: text.trim(),
          mentions: participants
        })

        success++

        await sleep(1500)
      } catch (e) {
        failed++
        console.error(`Gagal kirim ke ${jid}:`, e?.message || e)
      }
    }

    await m.reply(
      `Broadcast selesai.\n\n` +
      `Berhasil : ${success} GC\n` +
      `Gagal    : ${failed} GC\n` +
      `Total    : ${groupIds.length} GC`
    )
  } catch (e) {
    console.error(e)

    await m.reply(
      `Gagal mengambil daftar grup.\n\n` +
      `${e?.message || e}`
    )
  }
}

handler.help = ['broadcast <pesan>']
handler.tags = ['owner']
handler.command = /^(broadcast|bcgc)$/i
handler.owner = true

export default handler