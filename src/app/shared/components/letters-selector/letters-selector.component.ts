import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CurrentUserService } from '../../services/current-user/current-user.service';
import { LetterService } from './letters-selector.service';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-letters-selector',
	templateUrl: './letters-selector.component.html',
	styleUrls: ['./letters-selector.component.scss'],
})
export class LettersSelectorComponent implements OnInit {
	@Input() selectedLetter = '';
	@Output() letterSelected: EventEmitter<string> = new EventEmitter();
	letters: any;

	constructor(private currentUserService: CurrentUserService, private letterService: LetterService) {}

	ngOnInit(): void {
		const currentLanguage = this.currentUserService.getCurrentLanguage();
		this.letters =
			currentLanguage !== LANGUAGE.EN
				? this.letterService.getArabicLetters()
				: this.letterService.getEnglishLetters();
		this.currentUserService.currentLanguage$.subscribe(language => {
			this.letters =
				language !== LANGUAGE.EN
					? this.letterService.getArabicLetters()
					: this.letterService.getEnglishLetters();
		});
	}

	selectLetter(letter: string): void {
		if (letter === this.selectedLetter) {
			// unselect
			this.selectedLetter = '';
		} else {
			this.selectedLetter = letter;
		}
		this.letterSelected.emit(this.selectedLetter);
	}
}
