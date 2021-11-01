import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-employee-job-details-form',
	templateUrl: './employee-job-details-form.component.html',
	styleUrls: ['./employee-job-details-form.component.scss'],
})
export class EmployeeJobDetailsFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});

	projectName = new TextBox({
		key: 'project_name',
		label: 'internal_database.project_name',
	});
	projectLocation: DynamicInput = {
		placeholder: '',
		label: 'internal_database.project_location',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		validations: {
			exists: false,
		},
		options: [],
		dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
	};
	projectAssignedDate = new Datepicker({
		key: 'project_assigned_date',
		label: 'internal_database.pjt_assigned_date',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	category: DynamicInput = {
		placeholder: '',
		label: 'internal_database.category',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: false,
		},
		options: [],
	};
	product: DynamicInput = {
		placeholder: '',
		label: 'internal_database.product',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: false,
		},
		options: [],
	};
	specialty: DynamicInput = {
		placeholder: '',
		label: 'internal_database.specialty',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: false,
		},
		options: [],
	};
	recommendation: DynamicInput = {
		placeholder: '',
		label: 'internal_database.recommendation',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		validations: {
			exists: false,
		},
		options: [
			{
				_id: 'yes',
				option: 'internal_database.yes',
				with_comment: false,
			},
			{
				_id: 'no',
				option: 'internal_database.no',
				with_comment: false,
			},
		],
		config: {
			radioListClasses: 'flex-row mt-2',
		},
	};
	remark: DynamicInput = {
		placeholder: '',
		label: 'internal_database.remark_recommendation',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: false,
		},
		options: [],
	};

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addControlsToForm();
	}

	addControlsToForm(): void {
		this.form.addControl(this.projectName.key, this.inputGeneratorService.generateFormControl(this.projectName));
		this.form.addControl(
			this.projectAssignedDate.key,
			this.inputGeneratorService.generateFormControl(this.projectAssignedDate),
		);
	}
}
