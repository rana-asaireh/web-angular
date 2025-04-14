import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { Translation } from '@shared/models/translations.model';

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

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		if (this.currentUserService.getCurrentLanguage() === LANGUAGE.AR) {
			this.translateSkills();
		}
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

	translateSkills(): void {
		if (this.field?.primaryLabel) {
			this.field.primaryLabel.job_post =
				this.field.primaryLabel.translations?.[this.currentLanguage]?.job_post ||
				this.field.primaryLabel.job_post;

			this.field.primaryLabel.job_seeker =
				this.field.primaryLabel.translations?.[this.currentLanguage]?.job_seeker ||
				this.field.primaryLabel.job_seeker;
		}
	}
	setSkillValue(): void {
		this.skillLabel =
			this.field?.primaryLabel?.translations?.[this.currentLanguage]?.job_seeker ||
			this.field?.primaryLabel.job_seeker;
	}
}
