import { Component, Input, OnInit } from '@angular/core';
import { COMPOSITE } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { JobSeeker } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-career-fari-event-candidate-item',
	templateUrl: './career-fari-event-candidate-item.component.html',
	styleUrls: ['./career-fari-event-candidate-item.component.scss'],
})
export class CareerFariEventCandidateItemComponent implements OnInit {
	@Input() jobseeker!: JobSeeker;
	@Input() displayFields: DynamicInput[] = [];
	currentLanguage!: string;
	fieldsValues: { label: string; value: string }[] = [];

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		this.formatData();
	}

	formatData(): void {
		this.displayFields.forEach(field => {
			let value: any = this.jobseeker;
			if (!field.pre_defined) {
				value = value.custom_fields;
			}

			value = value[field.key];

			if (field.type === COMPOSITE) {
				if (value) {
					const childValues = Array.isArray(value) ? value : [value];
					childValues.forEach((childValue: any) => {
						field.children?.forEach((childField: DynamicInput) => {
							this.fieldsValues.push({
								label: childField.label,
								value: this.formatValue(childValue[childField.key]),
							});
						});
					});
				}
			} else {
				value = this.formatValue(value);
				this.fieldsValues.push({
					label: field.label,
					value,
				});
			}
		});
	}

	formatValue(value: any): string {
		if (value?.translations) {
			return (
				value?.translations?.[this.currentLanguage]?.job_post ||
				value?.translations?.[this.currentLanguage]?.job_seeker ||
				value?.translations?.[this.currentLanguage]?.name
			);
		} else {
			return value?.job_post || value?.job_seeker || value?.name || value;
		}
	}

	viewCandidateProfile(): void {
		window.open(`/admin/talent-acquisition/candidate-search/profile/${this.jobseeker._id}`);
	}
}
