import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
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
	jobDetailsForm: FormGroup = new FormGroup({});
	jobDetailsItems: any[] = [];
	lastSelectedCategoryName = '';
	lastSelectedProductName = '';
	lastSelectedSpecialtyName = '';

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
		key: 'category',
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
		label: '',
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
		this.jobDetailsForm.addControl(
			this.projectName.key,
			this.inputGeneratorService.generateFormControl(this.projectName),
		);
		this.jobDetailsForm.addControl(
			this.projectLocation.key,
			this.inputGeneratorService.generateFormControl(this.projectLocation),
		);
		this.jobDetailsForm.addControl(
			this.projectAssignedDate.key,
			this.inputGeneratorService.generateFormControl(this.projectAssignedDate),
		);
		this.jobDetailsForm.addControl(
			this.jobDetailsTimeFrameFrom.key,
			this.inputGeneratorService.generateFormControl(this.jobDetailsTimeFrameFrom),
		);
		this.jobDetailsForm.addControl(
			this.jobDetailsTimeFrameTo.key,
			this.inputGeneratorService.generateFormControl(this.jobDetailsTimeFrameTo),
		);
		this.jobDetailsForm.addControl(
			this.projectCode.key,
			this.inputGeneratorService.generateFormControl(this.projectCode),
		);
		this.jobDetailsForm.addControl(
			this.vacation.key,
			this.inputGeneratorService.generateFormControl(this.vacation),
		);

		this.form.addControl('jobDetailsForm', this.jobDetailsForm);
	}

	resetJobDetailsForm(): void {
		this.lastSelectedCategoryName = '';
		this.lastSelectedProductName = '';
		this.lastSelectedSpecialtyName = '';
		this.jobDetailsForm.reset();
	}

	addMore(): void {
		console.log(this.jobDetailsForm.value);
		const formValue = this.jobDetailsForm.value;
		this.jobDetailsItems.push({
			category: null,
			job_details_time_frame_from: null,
			job_details_time_frame_to: null,
			product: null,
			project_assigned_date: null,
			project_code: formValue.project_code,
			project_location: formValue.project_location,
			project_name: formValue.project_name,
			recommendation: formValue.recommendation,
			remark: formValue.remark,
			specialty: null,
			vacation: formValue.vacation,
		});
		this.resetJobDetailsForm();
	}

	categoryChanged(event: { id: string; input: Dropdown }): void {
		this.lastSelectedCategoryName = event.input.options?.find(option => option.key === event.id)?.value || '';
	}

	productChanged(event: { id: string; input: Dropdown }): void {
		this.lastSelectedProductName = event.input.options?.find(option => option.key === event.id)?.value || '';
	}

	specialtyChanged(event: { id: string; input: Dropdown }): void {
		this.lastSelectedSpecialtyName = event.input.options?.find(option => option.key === event.id)?.value || '';
	}
}
