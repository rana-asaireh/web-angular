import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-employee-talent-form',
	templateUrl: './employee-talent-form.component.html',
	styleUrls: ['./employee-talent-form.component.scss'],
})
export class EmployeeTalentFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	talents: { talent: string; performanceResult: string; year: string }[] = [];

	keyTalent: DynamicInput = {
		placeholder: '',
		label: 'internal_database.key_talent',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		validations: {
			exists: false,
		},
		options: [],
		dropdown_values_key: DROPDOWN_VALUES.SKILLS,
	};
	performanceResult: DynamicInput = {
		placeholder: '',
		label: 'internal_database.performance_result',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: false,
		},
		options: [
			{
				_id: 'best',
				option: 'internal_database.best',
				with_comment: false,
			},
			{
				_id: 'excellent',
				option: 'internal_database.excellent',
				with_comment: false,
			},
			{
				_id: 'poor',
				option: 'internal_database.poor',
				with_comment: false,
			},
		],
	};
	year = new TextBox({
		key: 'year',
		label: 'internal_database.year',
		type: 'number',
		validation: {
			min: 1940,
			max: 2040,
		},
	});

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addControlsToForm();
	}

	addControlsToForm(): void {
		this.form.addControl(this.year.key, this.inputGeneratorService.generateFormControl(this.year));
	}

	addTalent(): void {
		// this.talents.push();
	}
}
