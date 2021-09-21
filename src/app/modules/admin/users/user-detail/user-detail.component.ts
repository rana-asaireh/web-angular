import { combineLatest } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { UsersService } from '../services/users.service';
import { Role, User } from '@shared/models/user.model';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { HttpErrorResponse } from '@angular/common/http';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { LANGUAGE } from '@shared/constants';
import { upperCase } from '@shared/utilities/string';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
type actionType = 'edit' | 'create';

@Component({
	selector: 'hyr-user-detail',
	templateUrl: './user-detail.component.html',
	styleUrls: ['./user-detail.component.scss'],
})
export class UserDetailComponent implements OnInit {
	userId = '';
	action: actionType = 'create';
	loading = false;
	alertMessage = '';
	alertType = ALERT_TYPES.ERROR;
	errors: any = [];
	public form: FormGroup = new FormGroup({});
	formData = { roles: [], phone_number: '' };
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		type: 'text',
		label: 'others.input.label.first_name',
		validation: { required: true },
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		type: 'text',
		label: 'others.input.label.last_name',
		validation: { required: true },
	});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'others.input.label.email',
		validation: { required: true },
		config: {
			isReadOnly: false,
		},
	});
	mobileNumber: InputBase<string> = new PhoneInput({
		key: 'phone_number',
		type: 'phone-input',
		label: 'others.input.label.mobile',
		value: '',
	});

	roles: InputBase<string> = new Dropdown({
		key: 'roles',
		type: 'text',
		label: 'others.input.label.role_id',
		config: {
			multiple: true,
			isSearchable: true,
		},
		validation: { required: true },
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public translateService: TranslateService,
		public route: ActivatedRoute,
		public userService: UsersService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		const params = this.route.snapshot.paramMap;
		const id = params ? params.get('id') : null;
		this.userId = id || '';
		this.action = id ? 'edit' : 'create';
		this.loadData(id || undefined);
	}

	loadData(id?: string): void {
		const rolesServiceCall = this.userService.getRolesList();
		if (id) {
			combineLatest([this.userService.getUserData(id), rolesServiceCall]).subscribe(([userData, roles]) => {
				const rolesList: Role[] = roles.docs;
				const cleanUserRoles = userData.roles.filter(
					(userRole: Role) => rolesList.findIndex((role: Role) => role._id === userRole._id) === -1,
				);
				// merge user roles with first page roles
				this.setRolesOptions(rolesList.concat(cleanUserRoles));
				this.generateInputs();
				if (this.email.config) {
					this.email.config.isReadOnly = true;
				}
				// TODO fix change detection without using setTimeout
				setTimeout(() => {
					this.setUserData(userData);
				}, 0);
			});
		} else {
			rolesServiceCall.subscribe((result: any) => {
				this.setRolesOptions(result.docs);
				this.generateInputs();
			});
		}
	}

	generateInputs(): void {
		this.form = this.inputsGenerator.generateFormGroup([
			this.firstName,
			this.lastName,
			this.email,
			this.mobileNumber,
			this.roles,
		]);
	}

	get selectedRoles(): FormControl {
		return this.form.get('roles') as FormControl;
	}

	setRolesOptions(roles: Role[]): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			roles.forEach((role: Role) => {
				if (
					role.translations &&
					role.translations[upperCase(this.currentUserService.getCurrentLanguage())].name
				) {
					role.name = role.translations[upperCase(this.currentUserService.getCurrentLanguage())].name;
				}
			});
		}

		this.roles.options = roles.map((role: any) => {
			return {
				id: role._id,
				key: role._id,
				value: role.name,
			};
		});
	}

	setUserData(user: User): void {
		this.form.patchValue({
			...user,
			roles: user.roles.map((role: Role) => role._id),
		});
	}

	onSubmit = () => {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			this.alertMessage = '';
			this.formData = this.form.value;
			if (this.action === 'create') {
				this.loading = true;
				this.userService.createUser(this.formData).subscribe(
					() => {
						this.router.navigate(['/admin/users'], {
							queryParams: { status: 'success', action: 'user_created_success' },
						});
					},
					(error: HttpErrorResponse) => {
						this.loading = false;
						this.errors = error.error?.errors;
					},
				);
			} else if (this.action === 'edit') {
				this.loading = true;
				this.userService.updateUser(this.userId, this.formData).subscribe(
					(result: User) => {
						this.alertType = ALERT_TYPES.SUCCESS;
						this.alertMessage = 'settings.admin.users.create.user_updated_success';
						this.loading = false;
						this.setUserData(result);
					},
					(error: HttpErrorResponse) => {
						this.loading = false;
						this.alertType = ALERT_TYPES.ERROR;
						this.alertMessage = error.error?.errors[0]?.msg;
					},
				);
			}
		}
	};

	dropDownSearch(event: any): void {
		this.userService.getRolesList(event?.data?.term).subscribe((result: any) => {
			if (result.docs.length) {
				// generate dropdown options object of the search result
				const searchResultOptions: any[] = result.docs.map((role: any) => {
					return {
						id: role._id,
						key: role._id,
						value: role.name,
					};
				});

				// get dropdown options objects of the selected roles that aren't existed in the search result options array
				const selectedRolesOptions = this.roles.options?.filter(
					(option: any) =>
						this.selectedRoles.value?.findIndex((roleId: string) => option.key === roleId) > -1 &&
						searchResultOptions.findIndex((searchOption: any) => searchOption.key === option.key) === -1,
				);

				this.roles.options?.splice(
					0,
					this.roles.options?.length || 0,
					...(selectedRolesOptions?.concat(...(searchResultOptions || [])) || []),
				);
			}
		});
	}
}
