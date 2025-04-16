import { Component, Input, OnInit } from '@angular/core';
import { Translation } from '@shared/models/translations.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

@Component({
	selector: 'hyr-skills-languages-form-item',
	templateUrl: './skills-languages-form-item.component.html',
	styleUrls: ['./skills-languages-form-item.component.scss'],
})
export class SkillsLanguagesFormItemComponent implements OnInit {
	@Input() height = '6px';
	@Input() field?: {
		primaryLabel: {
			name?: string;
			_id?: string;
			level: string;
			job_post?: string;
			job_seeker?: string;
			translations: Translation;
		};
		secondaryLabel: string;
	};
	percent = 80;
	total = [100, 100, 100];
	rate = 'expert';
	skillLabel? = '';
	currentLanguage = '';

	constructor(private translationPipe: getFieldTranslationPipe) {}

	ngOnInit(): void {
		switch (this.field?.secondaryLabel) {
			case 'beginner':
				this.total.fill(0);
				this.total[0] = 100;
				break;
			case 'intermediate':
				this.total = [100, 100, 0];
				break;
			case 'expert':
				this.total.fill(100);
				break;
		}
		this.setSkillValue();
	}

	setSkillValue(): void {
		this.skillLabel = this.translationPipe.transform(this.field?.primaryLabel, 'job_seeker');
	}
}
