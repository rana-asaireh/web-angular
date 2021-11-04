import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-employee-additional-information-section',
	templateUrl: './employee-additional-information-section.component.html',
	styleUrls: ['./employee-additional-information-section.component.scss'],
})
export class EmployeeAdditionalInformationSectionComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});

	currentStatus: DynamicInput = {
		key: 'current_status',
		placeholder: '',
		label: 'internal_database.current_status',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: false,
		},
		options: [
			{
				_id: 'active',
				option: 'internal_database.active',
				with_comment: false,
			},
			{
				_id: 'inactive',
				option: 'internal_database.inactive',
				with_comment: false,
			},
			{
				_id: 'standby',
				option: 'internal_database.standby',
				with_comment: false,
			},
		],
	};
	eclJoiningDate = new Datepicker({
		key: 'ecl_joining_date',
		label: 'internal_database.ecl_joining_date',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	demobDatePlanned = new Datepicker({
		key: 'demob_date_planned',
		label: 'internal_database.demob_date_planned',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	demobDateConfirmed = new Datepicker({
		key: 'demob_date_confirmed',
		label: 'internal_database.demob_date_confirmed',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	newProjectName = new TextBox({
		key: 'new_project_name',
		label: 'internal_database.new_project_name',
	});
	plannedJoiningDate = new Datepicker({
		key: 'planned_joining_date',
		label: 'internal_database.planned_joining_date',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	lastGrade = new TextBox({
		key: 'last_grade',
		label: 'internal_database.last_grade',
	});
	remark: DynamicInput = {
		key: 'remark',
		placeholder: '',
		label: 'internal_database.remark',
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
		this.form.addControl(
			this.eclJoiningDate.key,
			this.inputGeneratorService.generateFormControl(this.eclJoiningDate),
		);
		this.form.addControl(
			this.demobDatePlanned.key,
			this.inputGeneratorService.generateFormControl(this.demobDatePlanned),
		);
		this.form.addControl(
			this.demobDateConfirmed.key,
			this.inputGeneratorService.generateFormControl(this.demobDateConfirmed),
		);
		this.form.addControl(
			this.newProjectName.key,
			this.inputGeneratorService.generateFormControl(this.newProjectName),
		);
		this.form.addControl(
			this.plannedJoiningDate.key,
			this.inputGeneratorService.generateFormControl(this.plannedJoiningDate),
		);
		this.form.addControl(this.lastGrade.key, this.inputGeneratorService.generateFormControl(this.lastGrade));
	}
}
