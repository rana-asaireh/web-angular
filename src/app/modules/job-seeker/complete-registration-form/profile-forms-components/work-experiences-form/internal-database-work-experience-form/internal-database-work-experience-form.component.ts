import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { DropdownItems } from '@shared/models/dropdown-list-item.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-internal-database-work-experience-form',
	templateUrl: './internal-database-work-experience-form.component.html',
	styleUrls: ['./internal-database-work-experience-form.component.scss'],
})
export class InternalDatabaseWorkExperienceFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() projectFieldsList!: DropdownItems;
	@Input() projectSubfieldsList!: DropdownItems;
	@Input() projectProductsList!: DropdownItems;

	projectField: DynamicInput = {
		key: 'project_field',
		label: 'job_seeker.project_field',
		placeholder: 'others.shared.select.placeholder',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		validations: {
			exists: false,
		},
		options: [],
		dropdown_values_key: DROPDOWN_VALUES.PROJECT_FIELD,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		dropdown_values_options_exist: true,
	};
	projectSubField: DynamicInput = {
		key: 'project_sub_field',
		label: 'job_seeker.project_subfield',
		placeholder: 'others.shared.select.placeholder',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		validations: {
			exists: false,
		},
		options: [],
		dropdown_values_key: DROPDOWN_VALUES.PROJECT_SUBFIELD,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		dropdown_values_options_exist: true,
	};
	projectProduct: DynamicInput = {
		key: 'project_product',
		label: 'job_seeker.project_product',
		placeholder: 'others.shared.select.placeholder',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		validations: {
			exists: false,
		},
		options: [],
		dropdown_values_key: DROPDOWN_VALUES.PRODUCT,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		dropdown_values_options_exist: true,
	};
	remark: DynamicInput = {
		key: 'remark',
		label: 'job_seeker.remark',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: false,
		},
	};

	constructor() {}

	ngOnInit(): void {
		this.fillProjectFieldOptions(this.projectFieldsList);
		this.fillProjectSubfieldOptions(this.projectSubfieldsList);
		this.fillProjectProductOptions(this.projectProductsList);
	}

	fillProjectFieldOptions(projectFieldsList: DropdownItems): void {
		this.projectField.options = projectFieldsList.docs.map(projectField => {
			return {
				_id: projectField._id,
				option: projectField.name,
			};
		});
		this.projectField = { ...this.projectField };
	}

	fillProjectSubfieldOptions(projectSubfieldsList: DropdownItems): void {
		this.projectSubField.options = projectSubfieldsList.docs.map(projectSubfield => {
			return {
				_id: projectSubfield._id,
				option: projectSubfield.name,
			};
		});
		this.projectSubField = { ...this.projectSubField };
	}

	fillProjectProductOptions(projectProductsList: DropdownItems): void {
		this.projectProduct.options = projectProductsList.docs.map(projectProduct => {
			return {
				_id: projectProduct._id,
				option: projectProduct.name,
			};
		});
		this.projectProduct = { ...this.projectProduct };
	}
}
