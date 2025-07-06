import { Component, Input, OnChanges } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { FormattedGender, GenderResponse, Gender } from '@shared/models/analytics-model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-gender-cards',
	templateUrl: './gender-cards.component.html',
	styleUrls: ['./gender-cards.component.scss'],
})
export class GenderCardsComponent implements OnChanges {
	@Input() genderData?: GenderResponse;
	@Input() total?: number;
	formattedGenderData?: FormattedGender[];
	currentLang = LANGUAGE.EN;
	@Input() gendersProperties = {
		male: { icon: 'ri-men-fill', color: 'text-purple', class: 'bg-purple-100' },
		female: { icon: 'ri-women-fill', color: 'text-danger', class: 'bg-danger-100' },
		not_specified: { icon: '', color: '', class: 'border' },
	};

	constructor(private currentUserService: CurrentUserService) {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	ngOnChanges(): void {
		if (this.genderData) {
			this.formattedGenderData = this.formatGenderPayload(this.genderData);
		}
	}

	formatGenderPayload(gender: GenderResponse): FormattedGender[] {
		return Object.entries(gender)?.map(([key, value]: [string, Gender]) => {
			const percentage = Number(((value.doc_count / (this.total ?? 1)) * 100).toFixed(1));

			return {
				key: value?.translations?.[this.currentLang]?.job_post || value?.translations?.[this.currentLang],
				percentage: isNaN(percentage) ? 0 : percentage,
				icon: this.gendersProperties?.[key]?.icon,
				color: this.gendersProperties?.[key]?.color,
				class: this.gendersProperties?.[key]?.class,
			};
		});
	}
}
