import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { RolesService } from '../../services/roles.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CategoryFormGroup, CategorySectionsFormGroup, PermissionFormGroup, Role } from '@shared/models/user.model';
import { Router } from '@angular/router';
import { BackButtonService } from '@shared/components/back/back.service';

@Component({
	selector: 'hyr-roles-submit-form',
	templateUrl: './roles-submit-form.component.html',
	styleUrls: ['./roles-submit-form.component.scss'],
})
export class RolesSubmitFormComponent implements OnInit {
	@Input() roleId = '';
	@Input() isViewMode = false;
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	categoriesPermissionsList = [];
	permissionsList = [];
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.admin.roles.role_name',
		placeholder: 'others.enter_v2',
		validation: { required: true },
		config: {
			isDisabled: false,
		},
	});
	canCreate = false;
	canUpdate = false;
	isLoading = false;

	constructor(
		private rolesService: RolesService,
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private router: Router,
		private backButtonService: BackButtonService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([this.name]);
		this.formGroup = this.fb.group({
			categories: this.fb.array([]),
			...this.formGroup.controls,
		});
		if (this.roleId) {
			this.rolesService.get({ id: this.roleId }).subscribe((role: Role) => {
				this.formGroup.controls.name.patchValue(
					((role.is_super || role.fixed) &&
						role?.translations?.[this.currentUserService.getCurrentLanguage().toUpperCase()]?.name) ||
						role.name,
				);
				this.permissionsList = role.permissions;
				if (role.fixed && this.name.config) {
					this.name.config.isDisabled = true;
				}
			});
		}
		this.initRoles();
		if (this.isViewMode) {
			this.formGroup.disable();
		}
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_UPDATE);
	}

	onSubmit(): void {
		this.isLoading = true;
		const permissions: { _id: string }[] = [];
		console.log(this.formGroup?.getRawValue());
		this.formGroup?.getRawValue()?.categories?.forEach((category: CategoryFormGroup) => {
			category?.groups?.forEach((group: CategorySectionsFormGroup) => {
				group?.permissions?.forEach((permission: PermissionFormGroup) => {
					if (permission?.checked) {
						permissions.push({
							_id: permission.permission,
						});
					}
				});
			});
		});
		const { name } = this.formGroup.value;
		const payload = {
			name,
			permissions,
		};
		const submitApiCall: Observable<any> = this.roleId
			? this.rolesService.update(this.roleId, payload)
			: this.rolesService.create(payload);
		submitApiCall?.subscribe(
			() => {
				this.router.navigateByUrl(this.backButtonService?.previousUrl || '/admin/roles');
				this.toastService.show(
					this.translateService.instant(
						this.roleId
							? 'settings.admin.roles.edited_success_message'
							: 'settings.admin.roles.created_success_message',
					),
					{ classname: 'bg-success text-light' },
				);
				scrollTo();
				this.isLoading = false;
			},
			() => {
				scrollTo();
				this.isLoading = false;
			},
		);
	}
}
