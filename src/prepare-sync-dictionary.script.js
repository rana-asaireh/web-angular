console.log('parsing dictionary start');
const fs = require('fs');
const dir = fs.readdirSync(`${__dirname}/assets/i18n`);
let en = '{';
let ar = '{';
dir.forEach((file, index) => {
	if (fs.lstatSync(`${__dirname}/assets/i18n/${file}`).isDirectory()) {
		let filenameEn = fs.readFileSync(`${__dirname}/assets/i18n/${file}/en.json`, {
			encoding: 'utf8',
		});
		filenameEnIndex = filenameEn.indexOf('{');
		filenameEnLastIndex = filenameEn.lastIndexOf('}');
		filenameEn = filenameEn.slice(undefined, filenameEnLastIndex);
		filenameEn = filenameEn.slice(filenameEnIndex + 1);
		if (index !== dir.length - 1) {
			filenameEn += ',';
		}
		en += filenameEn;

		let filenameAr = fs.readFileSync(`${__dirname}/assets/i18n/${file}/ar.json`, {
			encoding: 'utf8',
		});
		filenameArIndex = filenameAr.indexOf('{');
		filenameArLastIndex = filenameAr.lastIndexOf('}');
		filenameAr = filenameAr.slice(undefined, filenameArLastIndex);
		filenameAr = filenameAr.slice(filenameArIndex + 1);
		if (index !== dir.length - 1) {
			filenameAr += ',';
		}
		ar += filenameAr;
	}
});

en += '}';
ar += '}';

function prepareTranslationsForSync(translationsObj) {
	const result = {};
	Object.keys(translationsObj).forEach(key => {
		result[key] = {};
		Object.keys(translationsObj[key]).forEach(subKey => {
			if (typeof translationsObj[key][subKey] === 'object') {
				Object.keys(translationsObj[key][subKey]).forEach(innerKey => {
					result[key][`${subKey}.${innerKey}`] = translationsObj[key][subKey][innerKey];
				});
			} else {
				result[key][subKey] = translationsObj[key][subKey];
			}
		});
	});
	return result;
}

const translations = {
	en: prepareTranslationsForSync(JSON.parse(en)),
	ar: prepareTranslationsForSync(JSON.parse(ar)),
};
fs.writeFileSync('./parsed-dictionary.json', JSON.stringify(translations));
fs.writeFileSync('src/assets/dist/en.json', JSON.stringify(translations.en));
fs.writeFileSync('src/assets/dist/ar.json', JSON.stringify(translations.ar));
console.log('parsing dictionary success, file content written to parsed-dictionary.json , en.json and ar.json');
