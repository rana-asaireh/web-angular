import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CurrentUserService } from '../../services/current-user/current-user.service';
import { LetterService } from './letters-selector.service';

@Component({
	selector: 'hyr-letters-selector',
	templateUrl: './letters-selector.component.html',
	styleUrls: ['./letters-selector.component.scss'],
})
export class LettersSelectorComponent implements OnInit {
	@Input() selectedLetter: string = '';
	@Output() letterSelected: EventEmitter<string> = new EventEmitter();
	letters: any;

	constructor(private currentUserService: CurrentUserService, private letterService: LetterService) {
		this.currentUserService.currentLanguage$.subscribe(language => {
			this.letters =
				language == language.AR
					? this.letterService.getArabicLetters()
					: this.letterService.getEnglishLetters();
		});
	}

	ngOnInit(): void {}
}
