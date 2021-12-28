import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-employee-additional-information-section',
	templateUrl: './employee-additional-information-section.component.html',
	styleUrls: ['./employee-additional-information-section.component.scss'],
})
export class EmployeeAdditionalInformationSectionComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() selectedTalents: any[] = [];

	currentStatus: DynamicInput = {
		key: 'current_status',
		placeholder: '',
		label: 'internal_database.current_status',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.CURRENT_STATUS,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		validations: {
			exists: false,
		},
		options: [],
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
		key: 'demobilization_date_planned',
		label: 'internal_database.demob_date_planned',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	demobDateConfirmed = new Datepicker({
		key: 'demobilization_date_confirmed',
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
		if (!this.isEditMode) {
			(this.eclJoiningDate.config || {}).isDisabled = true;
			(this.demobDatePlanned.config || {}).isDisabled = true;
			(this.demobDateConfirmed.config || {}).isDisabled = true;
			(this.plannedJoiningDate.config || {}).isDisabled = true;
		}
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
