import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ALERT_TYPES } from 'src/app/shared/components/alert/alert.component';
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
	@Input() roleId = '';
	@Output() formSubmitted = new EventEmitter<any>();
	loading = false;
	formGroup: FormGroup = new FormGroup({});
	categoriesPermissionsList = [];
	permissionsList = [];
	alertMessage = '';
	alertType = ALERT_TYPES.SUCCESS;

	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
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
		private router: Router,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([this.firstName]);
		this.formGroup = this.fb.group({
			categories: this.fb.array([]),
			...this.formGroup.controls,
		});
		if (this.roleId) {
			this.rolesService.get({ id: this.roleId }).subscribe((role: any) => {
				this.formGroup.controls.first_name.patchValue(role.name);
				this.permissionsList = role.permissions;
			});
		}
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
		this.loading = true;
		if (this.roleId) {
			this.rolesService
				.update(this.roleId, {
					permissions: [...perms],
					name: this.formGroup.value.first_name,
				})
				.subscribe(
					() => {
						this.loading = false;
						this.router.navigate([`/admin/roles`]);
					},
					(error: HttpErrorResponse) => {
						this.loading = false;
						this.alertType = ALERT_TYPES.ERROR;
						this.alertMessage = error.error?.errors[0]?.msg;
					},
				);
		} else {
			this.rolesService
				.create({
					permissions: [...perms],
					name: this.formGroup.value.first_name,
				})
				.subscribe(
					() => {
						this.loading = false;
						this.router.navigate([`/admin/roles`]);
					},
					(error: HttpErrorResponse) => {
						this.loading = false;
						this.alertType = ALERT_TYPES.ERROR;
						this.alertMessage = error.error?.errors[0]?.msg;
					},
				);
		}
	}
}
