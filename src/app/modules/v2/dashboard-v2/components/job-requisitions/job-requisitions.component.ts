import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-job-requisitions',
	templateUrl: './job-requisitions.component.html',
	styleUrls: ['./job-requisitions.component.scss'],
})
export class JobRequisitionsComponent implements OnInit {
	specialtyLevel = {
		key: 'specialty_level',
		placeholder: '',
		label: 'internal_database.specialty_level',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.SPECIALTY_LEVEL,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		validations: {
			exists: false,
		},
		config: {
			hideTopLabel: true,
		},
		options: [],
	};

	selectedJobsType: DynamicInput = {
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		key: 'selectedJobsType',
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: false,
			values: [
				{ value: 'all_jobs', label: 'dashboard.all_jobs' },
				{ value: 'single_jobs', label: 'dashboard.single_jobs' },
			],
		},
		answer: ['all_jobs'],
		validations: { exists: true },
	};

	selectedSingleJobs = {
		key: 'selectedSingleJobs',
		placeholder: '',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.SPECIALTY_LEVEL,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		validations: {
			exists: false,
		},
		config: {
			hideTopLabel: true,
		},
		options: [],
	};
	steps: any[] = [
		{ name: 'belal abu hani', clickable: false },
		{ name: 'ali ahmad', clickable: false },
		{ name: 'ali ahmad', clickable: false },
		{ name: 'ali ahmad', clickable: false },
		{ name: 'ali ahmad', clickable: false },
		{ name: 'ali ahmad', clickable: false },
		{ name: 'ali ahmad', clickable: false },
		{ name: 'ali ahmad', clickable: false },
		{ name: 'ali ahmad', clickable: false },
	];
	formGroup = new FormGroup({});

	constructor() {}

	ngOnInit(): void {}
}
