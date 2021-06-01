console.log('parsing dictionary start');
console.log(__dirname);
const fs = require('fs');

const en = fs.readFileSync(`${__dirname}/assets/i18n/en.json`, {
	encoding: 'utf8',
});
const ar = fs.readFileSync(`${__dirname}/assets/i18n/ar.json`, {
	encoding: 'utf8',
});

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
console.log('parsing dictionary success, file content written to parsed-dictionary.json');
