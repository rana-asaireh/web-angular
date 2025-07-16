import * as crypto from 'crypto';

export const decrypt = ({ text }: { text: string }): string => {
	const algorithm = 'aes-256-ctr';
	const ENCRYPTION_KEY = Buffer.from('FoCKvdLslUuB4y3EZlKate7XGottHski1LmyqJHvUhs=', 'base64');
	const textParts = text.split(':');
	const ivHex = textParts.shift();
	if (!ivHex) {
		throw new Error('Invalid encrypted text format: IV is missing');
	}
	const iv = Buffer.from(ivHex, 'hex');
	const encryptedText = Buffer.from(textParts.join(':'), 'hex');
	const decipher = crypto.createDecipheriv(algorithm, ENCRYPTION_KEY, iv);
	let decrypted = decipher.update(encryptedText);
	decrypted = Buffer.concat([decrypted, decipher.final()]);
	return decrypted.toString();
};
