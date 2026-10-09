import { parentPort } from 'worker_threads';

let handler = async (m, { conn }) => {
	if (global.conn.user.jid != conn.user.jid) throw '_eeeeeiiittsssss..._';

	await m.reply('```R E S T A R T . . .```');

	if (parentPort) {
		parentPort.postMessage('restart');
	} else {
		setTimeout(() => process.exit(1), 1000);
	}
};

handler.help = ['restart'];
handler.tags = ['owner'];
handler.command = /^(res(tart)?)$/i;
handler.owner = true;

export default handler;