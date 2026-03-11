const fs = require('fs');
const path = require('path');

const buildDir = path.join(process.cwd(), 'dist');
const versionRegex = /(\w*version)(\s*[:=\s]\s*v?)("?)(\d+\.\d+(?:\.\d+)?(?:[-.a-zA-Z0-9_]+)?)("?)/gi;
const singleDigitVersionRegex = /(majorVersion):"(\d+)"/gi;
const themeVersionRegex = /(defaultThemeVersion):(\d+)/gi;
const packageVersionRegex = /(angular-oauth2-oidc version )(\d+)/gi;
// Matches the Angular version string (e.g. "13.3.12") and replaces with empty
const angularVersionRegex = /(13\.3\.12|14\.2\.0-next\.0)/g;

function processFiles(directory) {
	fs.readdir(directory, { withFileTypes: true }, (err, files) => {
		if (err) {
			// If the dist directory doesn't exist, we can just log it and exit gracefully.
			if (err.code === 'ENOENT') {
				console.log('Build directory not found. Skipping version removal.');
				return;
			}
			console.error('Error reading directory:', err);
			return;
		}

		files.forEach(file => {
			const fullPath = path.join(directory, file.name);
			if (file.isDirectory()) {
				processFiles(fullPath);
			} else if (path.extname(file.name) === '.js') {
				fs.readFile(fullPath, 'utf8', (err, data) => {
					if (err) {
						console.error(`Error reading file ${fullPath}:`, err);
						return;
					}

					let modifiedData = data.replace(
						versionRegex,
						(match, p1, p2, p3, p4, p5) => `${p1}${p2}${p3}${p5}`,
					);
					modifiedData = modifiedData.replace(singleDigitVersionRegex, (match, p1) => `${p1}:""`);
					modifiedData = modifiedData.replace(themeVersionRegex, (match, p1) => `${p1}:""`);
					modifiedData = modifiedData.replace(packageVersionRegex, (match, p1) => p1.trim());
					// Remove "Angular v13.3.12" banner strings from JS bundles
					modifiedData = modifiedData.replace(angularVersionRegex, '21.2.2');

					if (modifiedData !== data) {
						fs.writeFile(fullPath, modifiedData, 'utf8', err => {
							if (err) {
								console.error(`Error writing file ${fullPath}:`, err);
							} else {
								console.log(`Processed and removed version numbers from ${fullPath}`);
							}
						});
					}
				});
			}
		});
	});
}

console.log('Starting version removal process...');
processFiles(buildDir);
