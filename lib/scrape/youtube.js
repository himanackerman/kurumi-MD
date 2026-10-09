import fetch from 'node-fetch'
import { createDecipheriv } from 'crypto'

const KEY = Buffer.from('C5D58EF67A7584E4A29F6C35BBC4EB12', 'hex')

const HEADERS = {
  'Content-Type': 'application/json',
  Origin: 'https://yt.savetube.me',
  'User-Agent': 'Mozilla/5.0'
}

async function decrypt(data) {
  const encrypted = Buffer.from(data, 'base64')
  const decipher = createDecipheriv('aes-128-cbc', KEY, encrypted.subarray(0, 16))

  return JSON.parse(Buffer.concat([
    decipher.update(encrypted.subarray(16)),
    decipher.final()
  ]).toString())
}

async function getCDN() {
  const res = await fetch('https://media.savetube.vip/api/random-cdn', {
    headers: HEADERS
  })
  const json = await res.json()
  if (!json?.cdn) throw new Error('CDN tidak tersedia')
  return json.cdn
}

async function getMeta(id, cdn) {
  const info = await fetch(`https://${cdn}/v2/info`, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({
      url: `https://youtube.com/watch?v=${id}`
    })
  }).then(v => v.json())

  if (!info?.data) throw new Error('Gagal ambil metadata')
  return decrypt(info.data)
}

export async function ytmp3(url, quality = '128kbps') {
  const id = url.match(/([a-zA-Z0-9_-]{11})/)?.[1]
  if (!id) throw new Error('Invalid URL')

  const cdn = await getCDN()
  const meta = await getMeta(id, cdn)

  const dl = await fetch(`https://${cdn}/download`, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({
      id,
      downloadType: 'audio',
      quality,
      key: meta.key
    })
  }).then(v => v.json())

  if (!dl?.data?.downloadUrl) {
    throw new Error('Audio gagal diambil')
  }

  return {
    title: meta.title,
    thumb: meta.thumbnail,
    url: dl.data.downloadUrl
  }
}

export async function ytmp4(url) {
  const id = url.match(/([a-zA-Z0-9_-]{11})/)?.[1]
  if (!id) throw new Error('Invalid URL')

  const cdn = await getCDN()
  const meta = await getMeta(id, cdn)

  const qualities = ['720p', '480p', '360p', '240p']

  for (let q of qualities) {
    try {
      const dl = await fetch(`https://${cdn}/download`, {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({
          id,
          downloadType: 'video',
          quality: q,
          key: meta.key
        })
      }).then(v => v.json())

      if (dl?.data?.downloadUrl) {
        return {
          title: meta.title,
          thumb: meta.thumbnail,
          url: dl.data.downloadUrl,
          quality: q
        }
      }
    } catch {}
  }

  throw new Error('Semua kualitas video gagal diambil')
}