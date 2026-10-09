import fs from 'fs';
import { tmpdir } from 'os';
import Crypto from 'crypto';
import ff from 'fluent-ffmpeg';
import webp from 'node-webpmux';
import path from 'path';

const temp = process.platform === 'win32' ? process.env.TEMP : tmpdir();

export async function imageToWebp(media) {
	const tmpFileIn = path.join(temp, `${Crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.${media?.ext || 'png'}`);
	const tmpFileOut = path.join(temp, `${Crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.webp`);

	fs.writeFileSync(tmpFileIn, media.data);

	try {
		await new Promise((resolve, reject) => {
			ff(tmpFileIn)
				.on('error', reject)
				.on('end', () => resolve(true))
				//.addOutputOptions([`-vcodec`,`libwebp`,`-vf`,`scale=512:512:force_original_aspect_ratio=increase,fps=15,crop=512:512`]).toFormat('webp').save(tmpFileOut)
				.addOutputOptions([
					'-vcodec',
					'libwebp',
					'-vf',
					"scale='min(320,iw)':min'(320,ih)':force_original_aspect_ratio=decrease,fps=15, pad=320:320:-1:-1:color=white@0.0, split [a][b]; [a] palettegen=reserve_transparent=on:transparency_color=000000 [p]; [b][p] paletteuse",
				])
				.toFormat('webp')
				.saveToFile(tmpFileOut);
		});

		fs.promises.unlink(tmpFileIn);
		const buff = fs.readFileSync(tmpFileOut);
		fs.promises.unlink(tmpFileOut);

		return buff;
	} catch (e) {
		fs.existsSync(tmpFileIn) ? fs.promises.unlink(tmpFileIn) : '';
		fs.existsSync(tmpFileOut) ? fs.promises.unlink(tmpFileOut) : '';
		throw e;
	}
}

export async function videoToWebp(media) {
	const tmpFileIn = path.join(temp, `${Crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.${media?.ext || 'mp4'}`);
	const tmpFileOut = path.join(temp, `${Crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.webp`);

	fs.writeFileSync(tmpFileIn, media.data);

	try {
		await new Promise((resolve, reject) => {
			ff(tmpFileIn)
				.on('error', reject)
				.on('end', () => resolve(true))
				//.addOutputOptions([`-vcodec`,`libwebp`,`-vf`,`scale=512:512:force_original_aspect_ratio=increase,fps=15,crop=512:512`]).toFormat('webp').save(tmpFileOut)
				.addOutputOptions([
					'-vcodec',
					'libwebp',
					'-vf',
					"scale='min(320,iw)':min'(320,ih)':force_original_aspect_ratio=decrease,fps=15, pad=320:320:-1:-1:color=white@0.0, split [a][b]; [a] palettegen=reserve_transparent=on:transparency_color=000000 [p]; [b][p] paletteuse",
					'-loop',
					'0',
					'-ss',
					'00:00:00',
					'-t',
					'00:00:05',
					'-preset',
					'default',
					'-an',
					'-vsync',
					'0',
				])
				.toFormat('webp')
				.saveToFile(tmpFileOut);
		});

		fs.promises.unlink(tmpFileIn);
		const buff = fs.readFileSync(tmpFileOut);
		fs.promises.unlink(tmpFileOut);

		return buff;
	} catch (e) {
		fs.existsSync(tmpFileIn) ? fs.promises.unlink(tmpFileIn) : '';
		fs.existsSync(tmpFileOut) ? fs.promises.unlink(tmpFileOut) : '';
		throw e;
	}
}

export async function writeExif(media, metadata) {
	let wMedia = /webp/.test(media.mimetype) ? media.data : /image/.test(media.mimetype) ? await imageToWebp(media) : /video/.test(media.mimetype) ? await videoToWebp(media) : '';

	if (metadata && Object?.keys(metadata).length !== 0) {
		const img = new webp.Image();
		const json = {
			'sticker-pack-id': metadata?.packId || `hisoka-${Date.now()}`,
			'sticker-pack-name': metadata?.packName || '',
			'sticker-pack-publisher': metadata?.packPublish || '',
			'android-app-store-link': metadata?.androidApp || 'https://play.google.com/store/apps/details?id=com.bitsmedia.android.muslimpro',
			'ios-app-store-link': metadata?.iOSApp || 'https://apps.apple.com/id/app/muslim-pro-al-quran-adzan/id388389451?|=id',
			emojis: metadata?.emojis || ['😋', '😎', '🤣', '😂', '😁'],
			'is-avatar-sticker': metadata?.isAvatar || 0,
		};
		const exifAttr = Buffer.from([0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00]);
		const jsonBuff = Buffer.from(JSON.stringify(json), 'utf-8');
		const exif = Buffer.concat([exifAttr, jsonBuff]);
		exif.writeUIntLE(jsonBuff.length, 14, 4);
		await img.load(wMedia);
		img.exif = exif;

		return await img.save(null);
	}
}


/* ------------------------------------------------------------------
 * Pengganti wa-sticker-formatter (tanpa sharp, hanya ffmpeg + node-webpmux)
 * API dibuat kompatibel:
 *   new Sticker(buffer | url | path, { pack, author, type, quality, categories }).toBuffer()
 *   createSticker(buffer | url | path, { ... })
 *   StickerTypes.DEFAULT | FULL | CROPPED | CIRCLE
 * ------------------------------------------------------------------ */
export const StickerTypes = {
	DEFAULT: 'default',
	FULL: 'full',
	CROPPED: 'crop',
	CROP: 'crop',
	CIRCLE: 'circle',
};

async function toBufferInput(input) {
	if (Buffer.isBuffer(input)) return input;
	if (typeof input === 'string') {
		if (/^https?:\/\//i.test(input)) {
			const res = await fetch(input);
			if (!res.ok) throw new Error(`Gagal download media (${res.status})`);
			return Buffer.from(await res.arrayBuffer());
		}
		return fs.promises.readFile(input);
	}
	throw new TypeError('Input sticker harus berupa Buffer, URL, atau path file');
}

// deteksi jenis media dari magic bytes
function sniffMedia(buf) {
	const head = buf.subarray(0, 12);
	const s = head.toString('latin1');
	if (s.startsWith('RIFF') && s.slice(8, 12) === 'WEBP') return { ext: 'webp', animated: buf.includes('ANIM'), video: false };
	if (s.startsWith('GIF8')) return { ext: 'gif', animated: true, video: true };
	if (s.slice(4, 8) === 'ftyp') return { ext: 'mp4', animated: true, video: true };
	if (head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3) return { ext: 'webm', animated: true, video: true };
	if (head[0] === 0x89 && s.slice(1, 4) === 'PNG') return { ext: 'png', animated: false, video: false };
	if (head[0] === 0xff && head[1] === 0xd8) return { ext: 'jpg', animated: false, video: false };
	return { ext: 'bin', animated: false, video: false };
}

function stickerFilter(type, animated) {
	const fps = animated ? 'fps=15,' : '';
	if (type === 'crop') return `${fps}scale=512:512:force_original_aspect_ratio=increase:flags=lanczos,crop=512:512,format=rgba`;
	if (type === 'circle')
		return `${fps}scale=512:512:force_original_aspect_ratio=increase:flags=lanczos,crop=512:512,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-256,Y-256),256),alpha(X,Y),0)'`;
	// default & full: seluruh gambar muat di kanvas 512x512 (transparan)
	return `${fps}scale=512:512:force_original_aspect_ratio=decrease:flags=lanczos,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,setsar=1`;
}

async function ffmpegToWebp(buf, media, type, quality) {
	const id = Crypto.randomBytes(6).toString('hex');
	const tmpIn = path.join(temp, `${id}.${media.ext}`);
	const tmpOut = path.join(temp, `${id}.webp`);
	fs.writeFileSync(tmpIn, buf);
	const maxSize = media.animated ? 1024 * 1024 : 100 * 1024; // batas WhatsApp
	let q = quality ?? (media.animated ? 60 : 80);
	try {
		for (;;) {
			await new Promise((resolve, reject) => {
				const opts = ['-vcodec', 'libwebp', '-vf', stickerFilter(type, media.animated), '-lossless', '0', '-compression_level', '6', '-q:v', String(q), '-an'];
				if (media.animated) opts.push('-loop', '0', '-preset', 'default', '-t', '00:00:10');
				else opts.push('-frames:v', '1');
				ff(tmpIn).on('error', reject).on('end', () => resolve(true)).addOutputOptions(opts).toFormat('webp').save(tmpOut);
			});
			const out = fs.readFileSync(tmpOut);
			if (out.length <= maxSize || q <= 10) return out;
			q = Math.max(10, q - 15); // terlalu besar -> turunkan kualitas lalu ulangi
		}
	} finally {
		fs.existsSync(tmpIn) && fs.unlinkSync(tmpIn);
		fs.existsSync(tmpOut) && fs.unlinkSync(tmpOut);
	}
}

async function attachStickerExif(webpBuffer, { pack = '', author = '', categories = [''], id } = {}) {
	const img = new webp.Image();
	const json = {
		'sticker-pack-id': id || Crypto.randomBytes(32).toString('hex'),
		'sticker-pack-name': pack,
		'sticker-pack-publisher': author,
		emojis: categories,
		'is-avatar-sticker': 0,
	};
	const exifAttr = Buffer.from([0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00]);
	const jsonBuff = Buffer.from(JSON.stringify(json), 'utf-8');
	const exif = Buffer.concat([exifAttr, jsonBuff]);
	exif.writeUIntLE(jsonBuff.length, 14, 4);
	await img.load(webpBuffer);
	img.exif = exif;
	return await img.save(null);
}

export class Sticker {
	constructor(data, options = {}) {
		this.data = data;
		this.options = { type: 'default', pack: '', author: '', categories: [''], ...options };
	}
	async toBuffer() {
		const { type, pack, author, categories, id, quality } = this.options;
		const buf = await toBufferInput(this.data);
		const media = sniffMedia(buf);
		// webp animasi tidak bisa di-decode ffmpeg -> cukup tulis ulang exif-nya
		const webpBuf = media.ext === 'webp' && media.animated ? buf : await ffmpegToWebp(buf, media, type, quality);
		return attachStickerExif(webpBuf, { pack, author, categories, id });
	}
	build() {
		return this.toBuffer();
	}
	async toMessage() {
		return { sticker: await this.toBuffer() };
	}
}

export async function createSticker(data, options = {}) {
	return new Sticker(data, options).toBuffer();
}
