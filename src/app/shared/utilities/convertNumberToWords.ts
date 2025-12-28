import { NUMBERS_REGEX } from '@shared/constants/general';
import { NUMBER_TO_WORD_LOCALE_CODE } from '@shared/models/number-to-words.model';
import { ToWords } from 'to-words';
import { LANGUAGE } from '@shared/constants/website-settings';
import { isNotNullable } from './object';
/* eslint-disable */
/**
 *
 *
 * فيما يلي تعريف لبعض المصفوفات
 * التي تحتوي على تفسير الأرقام حسب المنازل العشرية
 *
 *
 */

/*
القيم الخاصة بقيم الآحاد
وحتى الرقم 12
* */
var ones = {
	0: 'صفر',
	1: 'واحد',
	2: 'اثنان',
	3: 'ثلاثة',
	4: 'أربعة',
	5: 'خمسة',
	6: 'ستة',
	7: 'سبعة',
	8: 'ثمانية',
	9: 'تسعة',
	10: 'عشرة',
	11: 'أحد عشر',
	12: 'اثنى عشر',
};

/*
القيم الخاصة بقيم العشرات
* */
var tens = {
	1: 'عشر',
	2: 'عشرون',
	3: 'ثلاثون',
	4: 'أربعون',
	5: 'خمسون',
	6: 'ستون',
	7: 'سبعون',
	8: 'ثمانون',
	9: 'تسعون',
};

/*
القيم الخاصة بقيم المئات
* */
var hundreds = {
	0: 'صفر',
	1: 'مائة',
	2: 'مئتان',
	3: 'ثلاثمائة',
	4: 'أربعمائة',
	5: 'خمسمائة',
	6: 'ستمائة',
	7: 'سبعمائة',
	8: 'ثمانمائة',
	9: 'تسعمائة',
};

/*
القيم الخاصة بقيم الآلاف
* */
var thousands = {
	1: 'ألف',
	2: 'ألفان',
	39: 'آلاف',
	1199: 'ألفًا',
};

/*
القيم الخاصة بقيم الملايين
* */
var millions = {
	1: 'مليون',
	2: 'مليونان',
	39: 'ملايين',
	1199: 'مليونًا',
};

/*
القيم الخاصة بقيم المليارات
* */
var billions = {
	1: 'مليار',
	2: 'ملياران',
	39: 'مليارات',
	1199: 'مليارًا',
};

/*
القيم الخاصة بقيم التريليونات
* */
var trillions = {
	1: 'تريليون',
	2: 'تريليونان',
	39: 'تريليونات',
	1199: 'تريليونًا',
};

var decimals = [
	'',
	'بالعشرة',
	'بالمئة',
	'بالألف',
	'بالعشرة آلاف',
	'بالمئة ألف',
	'بالمليون',
	'بالعشرة مليون',
	'بالمئة مليون',
	'بالمليار',
	'بالعشرة مليار',
	'بالمئة مليار',
	'بالترليون',
	'بالعشرة تلريون',
];

/**
 *
 * @param {*} number
 * هذه هي الدالة الرئيسية
 * والتي يتم من خلالها تفقيط الأرقام
 */
function tafqeet(number: any) {
	/**
	 * متغير لتخزين النص المفقط بداخله
	 */

	var value: any = '';
	number = parseInt(number);
	//التحقق من أن المتغير يحتوي أرقامًا فقط، وأقل من تسعة وتسعين تريليون
	if (number.toString().match(NUMBERS_REGEX) != null && number.toString().length <= 14) {
		switch (number.toString().length) {
			/**
			 * إذا كان العدد من 0 إلى 99
			 */
			case 1:
			case 2:
				value = oneTen(number);
				break;

			/**
			 * إذا كان العدد من 100 إلى 999
			 */
			case 3:
				value = hundred(number);
				break;

			/**
			 * إذا كان العدد من 1000 إلى 999999
			 * أي يشمل الآلاف وعشرات الألوف ومئات الألوف
			 */
			case 4:
			case 5:
			case 6:
				value = thousand(number);
				break;

			/**
			 * إذا كان العدد من 1000000 إلى 999999999
			 * أي يشمل الملايين وعشرات الملايين ومئات الملايين
			 */
			case 7:
			case 8:
			case 9:
				value = million(number);
				break;

			/**
			 * إذا كان العدد من 1000000000 إلى 999999999999
			 * أي يشمل المليارات وعشرات المليارات ومئات المليارات
			 */
			case 10:
			case 11:
			case 12:
				value = billion(number);
				break;

			/**
			 * إذا كان العدد من 100000000000 إلى 9999999999999
			 * أي يشمل التريليونات وعشرات التريليونات
			 */
			case 13:
			case 14:
			case 15:
				value = trillion(number);
				break;
		}
	}

	/**
	 * هذا السطر يقوم فقط بإزالة بعض الزوائد من النص الأخير
	 * تظهر هذه الزوائد نتيجة بعض الفروق في عملية التفقيط
	 * ولإزالتها يتم استخدام هذا السطر
	 */
	value = value
		.replace(/وصفر/g, '')
		.replace(/وundefined/g, '')
		.replace(/ +(?= )/g, '')
		.replace(/صفر و/g, '')
		.replace(/صفر/g, '')
		.replace(/مئتان أ/, 'مائتا أ')
		.replace(/مئتان م/, 'مائتا م');

	return value;
}

/**
 *
 * @param {*} number
 * الدالة الخاصة بالآحاد والعشرات
 */
function oneTen(number: any) {
	/**
	 * القيم الافتراضية
	 */
	var value = 'صفر';

	//من 0 إلى 12
	if (number <= 12) {
		switch (parseInt(number)) {
			case 0:
				value = ones['0'];
				break;
			case 1:
				value = ones['1'];
				break;
			case 2:
				value = ones['2'];
				break;
			case 3:
				value = ones['3'];
				break;
			case 4:
				value = ones['4'];
				break;
			case 5:
				value = ones['5'];
				break;
			case 6:
				value = ones['6'];
				break;
			case 7:
				value = ones['7'];
				break;
			case 8:
				value = ones['8'];
				break;
			case 9:
				value = ones['9'];
				break;
			case 10:
				value = ones['10'];
				break;

			case 11:
				value = ones['11'];
				break;

			case 12:
				value = ones['12'];
				break;
		}
	} else {
		/**
		 * إذا كان العدد أكبر من12 وأقل من 99
		 * يقوم بجلب القيمة الأولى من العشرات
		 * والثانية من الآحاد
		 */
		var first = getNth(number, 0, 0);

		var second = getNth(number, 1, 1);

		if (tens[first] == 'عشر') {
			value = ones[second] + ' ' + tens[first];
		} else {
			value = ones[second] + ' و' + tens[first];
		}
	}

	return value;
}

/**
 *
 * @param {*} number
 * الدالة الخاصة بالمئات
 */
function hundred(number: any) {
	var value = '';

	/**
	 * إذا كان الرقم لا يحتوي على ثلاث منازل
	 * سيتم إضافة أصفار إلى يسار الرقم
	 */
	while (number.toString().length != 3) {
		number = '0' + number;
	}

	var first = getNth(number, 0, 0);

	/**
	 * تحديد قيمة الرقم الأول
	 */
	switch (parseInt(first)) {
		case 0:
			value = hundreds['0'];
			break;
		case 1:
			value = hundreds['1'];
			break;
		case 2:
			value = hundreds['2'];
			break;
		case 3:
			value = hundreds['3'];
			break;
		case 4:
			value = hundreds['4'];
			break;
		case 5:
			value = hundreds['5'];
			break;
		case 6:
			value = hundreds['6'];
			break;
		case 7:
			value = hundreds['7'];
			break;
		case 8:
			value = hundreds['8'];
			break;
		case 9:
			value = hundreds['9'];
			break;
	}

	/**
	 * إضافة منزلة العشرات إلى الرقم المفقط
	 * باستخدام دالة العشرات السابقة
	 */
	value = value + ' و' + oneTen(parseInt(getNth(number, 1, 2)));
	return value;
}

/**
 *
 * @param {*} number
 * الدالة الخاصة بالآلاف
 */
function thousand(number: any) {
	return thousandsTrillions(
		thousands['1'],
		thousands['2'],
		thousands['39'],
		thousands['1199'],
		0,
		parseInt(number),
		getNthReverse(number, 4),
	);
}

/**
 *
 * @param {*} number
 * الدالة الخاصة بالملايين
 */
function million(number: any) {
	return thousandsTrillions(
		millions['1'],
		millions['2'],
		millions['39'],
		millions['1199'],
		3,
		parseInt(number),
		getNthReverse(number, 7),
	);
}

/**
 *
 * @param {*} number
 * الدالة الخاصة بالمليارات
 */
function billion(number: any) {
	return thousandsTrillions(
		billions['1'],
		billions['2'],
		billions['39'],
		billions['1199'],
		6,
		parseInt(number),
		getNthReverse(number, 10),
	);
}

/**
 *
 * @param {*} number
 * الدالة الخاصة بالترليونات
 */
function trillion(number: any) {
	return thousandsTrillions(
		trillions['1'],
		trillions['2'],
		trillions['39'],
		trillions['1199'],
		9,
		parseInt(number),
		getNthReverse(number, 13),
	);
}

/**
 * هذه الدالة هي الأساسية بالنسبة للأرقام
 * من الآلاف وحتى التريليونات
 * تقوم هذه الدالة بنفس العملية للمنازل السابقة مع اختلاف
 * زيادة عدد المنازل في كل مرة
 * @param {*} one
 * @param {*} two
 * @param {*} three
 * @param {*} eleven
 * @param {*} diff
 * @param {*} number
 * @param {*} other
 */
function thousandsTrillions(one: any, two: any, three: any, eleven: any, diff: any, number: any, other: any) {
	/**
	 * جلب المنازل المتبقية
	 */
	other = tafqeet(parseInt(other));

	/**
	 * إذا كان المتبقي يساوي صفر
	 */
	if (other == '') {
		other = 'صفر';
	}

	var value = '';

	number = parseInt(number);

	/**
	 * التحقق من طول الرقم
	 * لاكتشاف إلى أي منزلة ينتمي
	 */
	switch (number.toString().length) {
		/**
		 * ألوف، أو ملايين، أو مليارات، أو تريليونات
		 */
		case 4 + diff:
			var ones = parseInt(getNth(number, 0, 0));
			switch (ones) {
				case 1:
					value = one + ' و' + other;
					break;
				case 2:
					value = two + ' و' + other;
					break;
				default:
					value = oneTen(ones) + ' ' + three + ' و' + other;
					break;
			}
			break;

		/**
		 * عشرات الألوف، أو عشرات الملايين، أو عشرات المليارات، أو عشرات التريليونات
		 */
		case 5 + diff:
			var tens: any = parseInt(getNth(number, 0, 1));
			switch (tens) {
				case 10:
					value = oneTen(tens) + ' ' + three + ' و' + other;
					break;
				default:
					value = oneTen(tens) + ' ' + eleven + ' و' + other;
					break;
			}
			break;

		/**
		 *مئات الألوف، أو مئات الملايين، أو مئات المليارات
		 */
		case 6 + diff:
			var hundreds = parseInt(getNth(number, 0, 2));

			var two: any = parseInt(getNth(number, 1, 2));
			var th = '';
			switch (two) {
				case 0:
					th = one;
					break;

				default:
					th = eleven;
					break;
			}
			value = hundred(hundreds) + ' ' + th + ' و' + other;
	}

	return value;
}

/**
 * دالة لجلب أجزاء من الرقم المراد تفقيطه
 */
function getNth(number: any, first: any, end: any) {
	var finalNumber = '';
	for (var i = first; i <= end; i++) {
		finalNumber = finalNumber + String(number).charAt(i);
	}
	return finalNumber;
}

/**
 * دالة تجلب أجزاء من الرقم بالعكس
 * @param {*} number
 * @param {*} limit
 */
function getNthReverse(number: any, limit: any) {
	var finalNumber = '';
	var x = 1;
	while (x != limit) {
		finalNumber = String(number).charAt(number.toString().length - x) + finalNumber;
		x++;
	}

	return finalNumber;
}

function countDecimals(number: string): number {
	let foundNumber = false;
	for (let i = 0; i < number.length; i++) {
		if (number[i] !== '0') {
			foundNumber = true;
		} else if (foundNumber) {
			return i + 1;
		}
	}
	if (foundNumber) {
		return number.length;
	} else {
		return 0;
	}
}

function convertNumberToArabicWord(number: number): string {
	const fraction = number.toString().split('.');
	let integerInWords = fraction[0] === '0' ? 'صفر' : tafqeet(fraction[0]);
	if (fraction.length === 2) {
		let numberOfDecimals = countDecimals(fraction[1]);
		return (
			integerInWords +
			' فاصلة ' +
			(numberOfDecimals <= 13 ? tafqeet(fraction[1]) + ` ${decimals[numberOfDecimals]}` : fraction[1])
		);
	} else {
		return integerInWords;
	}
}

function convertNumberToOtherWord(number: number, language: string): string {
	const toWords = new ToWords({
		localeCode: language,
		converterOptions: {
			currency: false,
			ignoreDecimal: false,
			ignoreZeroCurrency: false,
			doNotAddOnly: false,
		},
	});
	return toWords.convert(number);
}

export default function (number: number, language: NUMBER_TO_WORD_LOCALE_CODE): string {
	if (number >= 100000000000000) {
		return number.toString();
	}
	if (language === NUMBER_TO_WORD_LOCALE_CODE.AR) {
		return convertNumberToArabicWord(number);
	} else {
		return convertNumberToOtherWord(number, language);
	}
}

export const getNumberFormatLocale = ({ targetLanguage }: { targetLanguage: string }): string => {
	const { EN, AR } = NUMBER_TO_WORD_LOCALE_CODE;
	return targetLanguage === LANGUAGE.AR ? AR : EN;
};

export const formatNumberForCurrentLanguage = ({
	value,
	numberOfDecimalDigits,
	targetLanguage,
}: {
	value: number | undefined;
	numberOfDecimalDigits: number;
	targetLanguage: string;
}): string => {
	if (!isNotNullable(value)) {
		return '';
	}
	const currentNumberFormat = getNumberFormatLocale({ targetLanguage });
	return parseFloat(String(value)).toLocaleString(currentNumberFormat, {
		maximumFractionDigits: numberOfDecimalDigits,
		minimumFractionDigits: numberOfDecimalDigits,
	});
};
