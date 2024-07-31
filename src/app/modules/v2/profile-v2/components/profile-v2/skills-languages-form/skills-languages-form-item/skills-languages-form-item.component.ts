import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { Translation } from '@shared/models/translations.model';
import { JOB_TITLE_LENGTH_THRESHOLD } from '@shared/constants/general';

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
	skillLabel = '';
	showTooltip = false;

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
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
		this.checkTextLength();
	}

	translateSkills(): void {
		if (this.field?.primaryLabel) {
			this.field.primaryLabel.job_seeker =
				this.field.primaryLabel.translations?.AR?.job_seeker || this.field.primaryLabel.job_seeker;
			this.field.primaryLabel.job_post =
				this.field.primaryLabel.translations?.AR?.job_post || this.field.primaryLabel.job_post;
		}
	}
	setSkillValue(): void {
		this.skillLabel = this.field?.primaryLabel?.job_seeker || '';
	}

	checkTextLength(): void {
		const jobTitleLength = this.skillLabel.length;

		this.showTooltip = jobTitleLength > JOB_TITLE_LENGTH_THRESHOLD;
	}
}
