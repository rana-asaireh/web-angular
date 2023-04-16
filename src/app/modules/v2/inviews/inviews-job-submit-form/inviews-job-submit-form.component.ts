import { Component, Input, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-inviews-job-submit-form',
	templateUrl: './inviews-job-submit-form.component.html',
	styleUrls: ['./inviews-job-submit-form.component.scss'],
})
export class InviewsJobSubmitFormComponent implements OnInit {
	@Input() form = new FormGroup({});

	jobDetailsInputs: DynamicInput[] = [
		{
			key: 'title',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label: 'man_power_plan.job_title',
			placeholder: 'man_power_plan.job_title',
			validations: { exists: true },
		},
		{
			key: 'country',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			label: 'man_power_plan.country',
			validations: { exists: true },
		},
		{
			key: 'city',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			label: 'man_power_plan.city',
			validations: { exists: true },
		},
		{
			key: 'sector',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			label: 'man_power_plan.sector',
			validations: { exists: true },
		},
		{
			key: 'interview_language',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			label: 'man_power_plan.interview_language',
			validations: { exists: true },
		},
	];

	sliderCardInputs = [
		{
			title: 'man_power_plan.agree_ableness',
			subject: 'man_power_plan.agree_ableness_subject',
			input: {
				config: { min: 0, max: 50, hideTopLabel: true },
				key: 'years_of_experience',
				label: 'year_of_experience',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
		},
		{
			title: 'man_power_plan.agree_ableness',
			subject: 'man_power_plan.agree_ableness_subject',
			input: {
				config: { min: 0, max: 50, hideTopLabel: true },
				key: 'years_of_experience',
				label: 'year_of_experience',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
		},
		{
			title: 'man_power_plan.agree_ableness',
			subject: 'man_power_plan.agree_ableness_subject',
			input: {
				config: { min: 0, max: 50, hideTopLabel: true },
				key: 'years_of_experience',
				label: 'year_of_experience',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
		},
		{
			title: 'man_power_plan.agree_ableness',
			subject: 'man_power_plan.agree_ableness_subject',
			input: {
				config: { min: 0, max: 50, hideTopLabel: true },
				key: 'years_of_experience',
				label: 'year_of_experience',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
		},
		{
			title: 'man_power_plan.agree_ableness',
			subject: 'man_power_plan.agree_ableness_subject',
			input: {
				config: { min: 0, max: 50, hideTopLabel: true },
				key: 'years_of_experience',
				label: 'year_of_experience',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
		},
	];

	constructor() {}

	ngOnInit(): void {}
}
