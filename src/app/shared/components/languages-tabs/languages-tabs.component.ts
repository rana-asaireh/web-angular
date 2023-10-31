import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DictionaryLanguage } from '@shared/models/dictionary.model';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-languages-tabs',
	templateUrl: './languages-tabs.component.html',
	styleUrls: ['./languages-tabs.component.scss'],
})
export class LanguagesTabsComponent implements OnInit {
	@Input() selectedLanguage = '';
	@Input() isLoading = false;
	@Output() changeLanguage = new EventEmitter<any>();
	dictionaryLanguages: DictionaryLanguage[] = [];

	constructor(private dictionaryLanguagesService: DictionaryLanguagesService) {}

	ngOnInit(): void {
		this.getDictionaryLanguages();
	}

	getDictionaryLanguages(): void {
		this.dictionaryLanguagesService
			.getDictionaryLanguagesList(apiPaths?.dictionaryLanguages?.dictionaryLanguagesList, { limit: 1000 })
			.subscribe(languages => {
				this.dictionaryLanguages = languages.docs;
			});
	}
}
