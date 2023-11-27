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
	GENDERS_PROPERTIES = {
		male: { icon: 'ri-men-fill', color: 'text-purple', class: 'bg-purple-100' },
		female: { icon: 'ri-women-fill', color: 'text-danger', class: 'bg-danger-100' },
		not_specified: { icon: '', color: '', class: 'border' },
	};

	constructor(private currentUserService: CurrentUserService) {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	ngOnChanges(): void {
		console.log(this.genderData);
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
				icon: this.GENDERS_PROPERTIES?.[key]?.icon,
				color: this.GENDERS_PROPERTIES?.[key]?.color,
				class: this.GENDERS_PROPERTIES?.[key]?.class,
			};
		});
	}
}
