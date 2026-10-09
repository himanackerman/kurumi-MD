import fs from 'fs';
import pathLib from 'path';
let handler = async (m, { text, usedPrefix, command }) => {
	if (!text) throw `uhm.. teksnya mana?\n\npenggunaan:\n${usedPrefix + command} <teks>\n\ncontoh:\n${usedPrefix + command} plugins/file.js`;
	if (!m.quoted?.text) throw `balas pesan nya!`;
	let path = `./plugins/${text}.js`;
	fs.mkdirSync(pathLib.dirname(path), { recursive: true }); // buat sub folder kalau belum ada
	await fs.writeFileSync(path, m.quoted.text);
	m.reply(`tersimpan di ${path}`);
};
handler.help = ['sfp <text>'];
handler.tags = ['owner'];
handler.command = /^(sfp|sp|saveplugin)$/i;
handler.owner = true;
export default handler;