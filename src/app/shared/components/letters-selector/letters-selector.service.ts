import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LANGUAGE } from '../../constants';
import { CurrentUserService } from '../../services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class LetterService {
	letters: string[] = [];
	constructor() {}
	getArabicLetters(): string[] {
		return [
			'ا',
			'ب',
			'ت',
			'ث',
			'ج',
			'ح',
			'خ',
			'د',
			'ذ',
			'ر',
			'ز',
			'س',
			'ش',
			'ص',
			'ض',
			'ط',
			'ظ',
			'ع',
			'غ',
			'ف',
			'ق',
			'ك',
			'ل',
			'م',
			'ن',
			'ه',
			'و',
			'ي',
		];
	}
	getEnglishLetters(): string[] {
		return [
			'A',
			'B',
			'C',
			'D',
			'E',
			'F',
			'G',
			'H',
			'I',
			'J',
			'K',
			'L',
			'M',
			'N',
			'O',
			'P',
			'Q',
			'R',
			'S',
			'T',
			'U',
			'V',
			'W',
			'X',
			'Y',
			'Z',
		];
	}
}
