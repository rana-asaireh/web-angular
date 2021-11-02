import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-employee-talent-form',
	templateUrl: './employee-talent-form.component.html',
	styleUrls: ['./employee-talent-form.component.scss'],
})
export class EmployeeTalentFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	skillFormArray: FormArray = new FormArray([]);
	talents: { talent: any; performanceResult: string; year: string }[] = [];
	lastSelectedTalentName = '';
	skillLevel: DynamicInput = {
		key: 'skill_level',
		placeholder: '',
		label: 'internal_database.skill_level',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: false,
		},
		options: [],
	};
	performanceResult: DynamicInput = {
		key: 'performance_result',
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
		this.initializeForm();
	}

	initializeForm(): void {
		this.form.addControl('skillFormArray', this.skillFormArray);
		this.addTalent();
	}

	skillLevelChanged(event: { id: string; input: Dropdown }, index: number): void {
		this.lastSelectedTalentName = event.input.options?.find(option => option.key === event.id)?.value || '';
		console.log(index);
	}

	addTalent(): void {
		this.skillFormArray.push(this.inputGeneratorService.generateFormGroup([this.year]));
		// console.log(this.skillFormArray.get(this.year.key));
		// this.talents.push({
		// 	talent: { _id: this.talentForm.value.skill_level, name: this.lastSelectedTalentName },
		// 	performanceResult: this.talentForm.value.performance_result,
		// 	year: this.talentForm.value.year,
		// });
		// this.talentForm.reset();
	}
}
