const fs = require('fs');
const path = require('path');

const version = new Date().getTime();
const possiblePaths = [
	path.join(__dirname, '../dist/hyrdd/browser/index.html'),
	path.join(__dirname, '../dist/index.html'),
];

let indexPath = possiblePaths.find(p => fs.existsSync(p));

if (indexPath) {
	let content = fs.readFileSync(indexPath, 'utf8');
	if (content.includes('{{APP_VERSION}}')) {
		content = content.replace(/{{APP_VERSION}}/g, version);
		fs.writeFileSync(indexPath, content);
		console.log(`Updated env.js version in ${indexPath} to: ${version}`);
	} else {
		console.warn(`Placeholder {{APP_VERSION}} not found in ${indexPath}.`);
	}
} else {
	console.error('index.html not found in any expected dist folder!');
	process.exit(1);
}
