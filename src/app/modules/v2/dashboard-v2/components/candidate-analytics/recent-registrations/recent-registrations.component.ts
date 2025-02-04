import { Component } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-recent-registrations',
	templateUrl: './recent-registrations.component.html',
	styleUrls: ['./recent-registrations.component.scss'],
})
export class RecentRegistrationsComponent {
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	users = this.candidateAnalyticsService.getRecentRegistrationsUsers();
	formGroup = new FormGroup({});
	selectedCountry = '';
	from: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DATE,
		key: 'from',
		label: 'dashboard.from',
		placeholder: 'dashboard.from',
		config: {
			hideTopLabel: true,
		},
	};
	to: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DATE,
		key: 'to',
		label: 'dashboard.to',
		placeholder: 'dashboard.to',
		config: {
			hideTopLabel: true,
		},
	};
	education: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		key: 'education',
		label: 'dashboard.education',
		placeholder: 'dashboard.education',
		config: {
			hideTopLabel: true,
		},
		dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
	};
	nationality: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		key: 'nationality',
		label: 'dashboard.nationality',
		placeholder: 'dashboard.nationality',
		config: {
			hideTopLabel: true,
		},
		dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
	};
	country: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		key: 'country',
		label: 'dashboard.country',
		placeholder: 'dashboard.country',
		config: {
			hideTopLabel: true,
		},
		dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
	};
	city: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		key: 'city',
		label: 'dashboard.city',
		placeholder: 'dashboard.city',
		config: {
			hideTopLabel: true,
		},
		dropdown_values_key: DROPDOWN_VALUES.CITIES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
	};
	assignSelectedCountry({ event }: { event: { id: string } }): void {
		console.log(event);
		this.selectedCountry = event.id;
	}
}
