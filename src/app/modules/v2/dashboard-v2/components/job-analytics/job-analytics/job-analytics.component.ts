import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-job-analytics',
	templateUrl: './job-analytics.component.html',
	styleUrls: ['./job-analytics.component.scss'],
})
export class JobAnalyticsComponent {
	formGroup = new FormGroup({});
	sort: DynamicInput = {
		key: 'sort',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'country', label: 'country' },
				{ value: 'city', label: 'city' },
			],
		},
	};
	year: DynamicInput = {
		key: 'year',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
		},
	};
	applicationStatsFilter: DynamicInput = {
		key: 'sort',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'all_time', label: 'All Time' },
				{ value: 'yearly', label: 'Yearly' },
				{ value: 'quarterly', label: 'Quarterly' },
				{ value: 'custom', label: 'Custom' },
			],
			classes: 'h-md',
		},
	};
	applicationStatsYearFilter: DynamicInput = {
		key: 'application_stats_year_filter',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
		},
	};
	jobsByCountriesAndCitiesFilter: DynamicInput = {
		key: 'jobsByCountriesAndCitiesFilter',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'all_time', label: 'All Time' },
				{ value: 'yearly', label: 'Yearly' },
				{ value: 'quarterly', label: 'Quarterly' },
				{ value: 'custom', label: 'Custom' },
			],
			classes: 'h-md',
		},
	};
	jobsByCountriesAndCitiesStatus: DynamicInput = {
		key: 'sort',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			classes: 'h-md',
		},
	};
	activitiesFilter: DynamicInput = {
		key: 'activitiesFilter',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'last_24', label: 'Last 24hr' },
				{ value: 'last_48', label: 'Last 48hr' },
				{ value: 'last_week', label: 'Last Week' },
			],
			classes: 'h-md',
		},
	};
	constructor() {}
}
