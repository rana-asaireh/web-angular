import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { Checkbox } from 'src/app/shared/components/form-inputs/components/checkbox/checkbox';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { RolesService } from '../../services/roles.service';

@Component({
	selector: 'hyr-roles-submit-form',
	templateUrl: './roles-submit-form.component.html',
	styleUrls: ['./roles-submit-form.component.scss'],
})
export class RolesSubmitFormComponent implements OnInit {
	@Output() formSubmitted = new EventEmitter<any>();

	formGroup: FormGroup = new FormGroup({});
	categoriesList = [];
	categoriesPermissionsList = [];
	permissionsList = [];
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		type: 'text',
		label: 'Role name',
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
	});
	selectedCategory = 0;
	constructor(
		private rolesService: RolesService,
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([this.firstName]);
		this.formGroup = this.fb.group({
			categories: this.fb.array([]),
			...this.formGroup.controls,
		});
	}

	onSubmit(): void {
		const perms: { _id: any }[] = [];
		this.formGroup.value.categories.map((category: any) => {
			category.permissions.map((permission: any) => {
				if (permission.checked) {
					perms.push({
						_id: permission.permission,
					});
				}
			});
		});

		this.rolesService
			.create({
				permissions: [...perms],
				name: this.formGroup.value.first_name,
			})
			.subscribe();
	}
}
