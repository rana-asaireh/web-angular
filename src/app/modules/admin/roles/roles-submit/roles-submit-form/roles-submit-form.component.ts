import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { RolesService } from '../../services/roles.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { ADMIN_ROLES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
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

	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.admin.roles.role_name',
		validation: { required: true },
		config: {
			isReadOnly: false,
		},
	});
	selectedCategory = 0;
	canCreate = false;
	canUpdate = false;

	constructor(
		private rolesService: RolesService,
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([this.name]);
		this.formGroup = this.fb.group({
			categories: this.fb.array([]),
			...this.formGroup.controls,
		});
		if (this.roleId) {
			this.rolesService.get({ id: this.roleId }).subscribe((role: any) => {
				this.formGroup.controls.name.patchValue(role.name);
				this.permissionsList = role.permissions;
				if (role.fixed && this.name.config) {
					this.name.config.isReadOnly = true;
				}
			});
		}
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_UPDATE);
	}

	onSubmit(): void {
		this.alertMessage = '';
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
					name: this.formGroup.value.name,
				})
				.subscribe(
					() => {
						this.loading = false;
						this.router.navigate([`/admin/roles`]);
					},
					(error: HttpErrorResponse) => {
						this.setErrors(error);
					},
				);
		} else {
			this.rolesService
				.create({
					permissions: [...perms],
					name: this.formGroup.value.name,
				})
				.subscribe(
					() => {
						this.loading = false;
						this.router.navigate([`/admin/roles`]);
					},
					(error: HttpErrorResponse) => {
						this.setErrors(error);
					},
				);
		}
	}
	setErrors(error: HttpErrorResponse): void {
		this.loading = false;
		this.alertType = ALERT_TYPES.ERROR;
		this.alertMessage = `${error.error?.message} ${error.error?.errors?.map((item: { msg: string }) => item.msg)}`;
		scrollTo();
	}
}
