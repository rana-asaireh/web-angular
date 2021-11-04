import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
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
	projectLocation = new TextBox({
		key: 'project_location',
		label: 'internal_database.project_location',
	});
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
		key: 'product',
		placeholder: '',
		label: 'internal_database.product',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: false,
		},
		options: [],
	};
	specialty: DynamicInput = {
		key: 'specialty',
		placeholder: '',
		label: 'internal_database.specialty',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: false,
		},
		options: [],
	};
	recommendation: DynamicInput = {
		key: 'recommendation',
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
		key: 'remark',
		placeholder: '',
		label: 'internal_database.remark_recommendation',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: false,
		},
		options: [],
	};
	jobDetailsTimeFrameFrom = new Datepicker({
		key: 'job_details_time_frame_from',
		label: 'internal_database.time_frame',
		placeholder: 'internal_database.from',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	jobDetailsTimeFrameTo = new Datepicker({
		key: 'job_details_time_frame_to',
		label: 'internal_database.time_frame',
		placeholder: 'internal_database.to',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	projectCode = new TextBox({
		key: 'project_code',
		label: 'internal_database.project_code',
	});
	vacation = new TextBox({
		key: 'vacation',
		label: 'internal_database.vacation_rotation',
		type: 'number',
		validation: { min: 0 },
	});

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addControlsToForm();
	}

	addControlsToForm(): void {
		this.form.addControl(this.projectName.key, this.inputGeneratorService.generateFormControl(this.projectName));
		this.form.addControl(
			this.projectLocation.key,
			this.inputGeneratorService.generateFormControl(this.projectLocation),
		);
		this.form.addControl(
			this.projectAssignedDate.key,
			this.inputGeneratorService.generateFormControl(this.projectAssignedDate),
		);
		this.form.addControl(
			this.jobDetailsTimeFrameFrom.key,
			this.inputGeneratorService.generateFormControl(this.jobDetailsTimeFrameFrom),
		);
		this.form.addControl(
			this.jobDetailsTimeFrameTo.key,
			this.inputGeneratorService.generateFormControl(this.jobDetailsTimeFrameTo),
		);
		this.form.addControl(this.projectCode.key, this.inputGeneratorService.generateFormControl(this.projectCode));
		this.form.addControl(this.vacation.key, this.inputGeneratorService.generateFormControl(this.vacation));
	}
}
