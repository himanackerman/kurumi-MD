<p align="center">
  <img src="media/thumbnail.jpg" alt="Kurumi-MD Banner" width="520"/>
</p>

<h1 align="center">✨ Kurumi-MD ✨</h1>

<p align="center">
  <i>Calm Outside, Powerful Inside.</i>
</p>

<p align="center">
  <b>Modular • Flexible • Extendable</b>
</p>

<p align="center">
  <img src="https://img.shields.io/github/stars/himanackerman/kurumi-MD?style=for-the-badge" />
  <img src="https://img.shields.io/github/forks/himanackerman/kurumi-MD?style=for-the-badge" />
  <img src="https://img.shields.io/github/license/himanackerman/kurumi-MD?style=for-the-badge" />
</p>

<p align="center">
  <a href="https://github.com/himanackerman/kurumi-MD">
    <img src="https://img.shields.io/badge/🌟_Star-black?style=for-the-badge"/>
  </a>
  <a href="https://github.com/himanackerman/kurumi-MD/fork">
    <img src="https://img.shields.io/badge/🍴_Fork-darkblue?style=for-the-badge"/>
  </a>
  <a href="https://whatsapp.com/channel/0029VbAYjQgKrWQulDTYcg2K">
    <img src="https://img.shields.io/badge/💬_WhatsApp_Channel-25D366?style=for-the-badge&logo=whatsapp&logoColor=white"/>
  </a>
</p>

<p align="center">
  <sub>
    ⛓️ Built upon a solid foundation by<br>
    <a href="https://github.com/AgusXzz"><b>AgusXzz</b></a> —
    <a href="https://github.com/AgusXzz/ChiiMD"><b>ChiiMD</b></a>
  </sub>
</p>

<hr>

## 📖 Tentang

**Kurumi-MD** adalah bot WhatsApp Multi-Device berbasis [Baileys](https://github.com/WhiskeySockets/Baileys). Satu fitur = satu file plugin, dikelompokkan per folder kategori, dan langsung aktif tanpa restart (hot reload).

- 🧩 Plugin per kategori (`plugins/<kategori>/<nama>.js`)
- 🔐 Login lewat pairing code
- 🎞️ Sticker berbasis ffmpeg, tanpa `sharp`

<hr>

## 📋 Persyaratan

- **Node.js 20+**
- **ffmpeg** (+ `ffprobe`), disarankan build dengan `libwebp` agar sticker animasi berfungsi

<hr>

## 🚀 Instalasi

```bash
git clone https://github.com/himanackerman/kurumi-MD.git
cd kurumi-MD
npm install
```

Edit `config.js`, lalu jalankan:

```bash
npm start
```

**Login pertama:** isi `global.pairingNumber` di `config.js` (format internasional, tanpa `+`). Saat start, bot menampilkan pairing code di console. Masukkan lewat WhatsApp: **Perangkat tertaut → Tautkan dengan nomor telepon**.

<hr>

## 🔧 Konfigurasi

Yang paling penting di `config.js`:

```js
global.pairingNumber = 628xxxxxxxxxx;                    // nomor bot
global.owner = [['628xxxxxxxxxx', 'Nama Owner', true]];  // owner
global.namebot = 'Kurumi MD';                            // nama bot
global.author = 'Nama Kamu';
```

> 🔒 Jangan upload `config.js` yang berisi API key atau nomor pribadi ke repo publik.

<hr>

## 📁 Struktur

```text
kurumi-MD/
├── index.js       # launcher + auto restart
├── main.js        # koneksi Baileys, loader plugin, hot reload
├── handler.js     # pemroses pesan dan pengecekan izin
├── config.js      # konfigurasi bot
├── lib/           # library internal
├── json/          # data game
├── plugins/       # semua fitur, per kategori
├── sessions/      # sesi login (otomatis)
└── database.json  # data user, chat, pengaturan (otomatis)
```

<hr>

## 🤖 Perintah Dasar

| Perintah | Fungsi |
| --- | --- |
| `.menu` | Daftar menu. `.menu all` semua perintah, `.menu <tag>` satu kategori |
| `.daftar <nama>.<umur>` | Registrasi user |
| `.profile` / `.limit` | Lihat profil / sisa limit |
| `.enable` / `.disable` | Aktif/nonaktifkan fitur |
| `.self` / `.public` | Mode bot khusus owner / semua orang (owner) |
| `.mutegc` / `.unmutegc` | Mute/unmute bot di satu grup (owner) |
| `.banchat` / `.unbanchat` | Ban/unban chat (owner) |
| `.getplugin` / `.sfp` / `.dfp` | Ambil / simpan / hapus plugin dari chat, contoh `.getplugin tools/toimg` (owner) |
| `.restart` | Restart bot (owner) |

<hr>

## 🛠️ Membuat Plugin

Buat file di folder kategori, misalnya `plugins/tools/halo.js`:

```js
let handler = async (m, { text, usedPrefix, command }) => {
  if (!text) throw `Contoh: ${usedPrefix + command} dunia`
  m.reply(`Halo, ${text}!`)
}

handler.help = ['halo <teks>']   // tampil di menu
handler.tags = ['tools']         // kategori menu
handler.command = /^(halo)$/i    // pemicu perintah
handler.limit = true             // pakai 1 limit

export default handler
```

Properti lain yang bisa dipakai: `premium`, `owner`, `rowner`, `mods`, `group`, `private`, `admin`, `botAdmin`, `register`, `level`, `customPrefix`, `before`, `all`, `disabled`.

<hr>

## 🩺 Troubleshooting

| Masalah | Solusi |
| --- | --- |
| `Dont: node main.js / Do: node index.js` | Jalankan lewat `index.js` / `npm start` |
| Sticker animasi tidak bergerak | Pasang ffmpeg dengan `libwebp` |
| `creds.json is broken` | Hapus folder `sessions/`, login ulang |
| `Cannot find module` | Hapus `node_modules`, lalu `npm install` di server tempat bot dijalankan |

<hr>

## 📜 Lisensi & Credits

Lisensi **MIT**.

- [AgusXzz](https://github.com/AgusXzz) — [ChiiMD](https://github.com/AgusXzz/ChiiMD), fondasi project ini
- [Baileys](https://github.com/WhiskeySockets/Baileys) — library WhatsApp Web

<hr>

<p align="center">
  <i>Built in Silence. Grows with Time.</i>
</p>
