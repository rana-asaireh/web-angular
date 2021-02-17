import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { UsersService } from '../services/users.service';
import { Role, User } from '@shared/models/user.model';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { HttpErrorResponse } from '@angular/common/http';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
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
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		type: 'text',
		label: 'others.input.label.last_name',
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
	});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'others.input.label.email',
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
	});
	mobileNumber: InputBase<string> = new PhoneInput({
		key: 'phone_number',
		type: 'phone-input',
		label: 'others.input.label.mobile',
		config: {
			hideTopLabel: false,
		},
		value: '',
	});

	roles: InputBase<string> = new Dropdown({
		key: 'roles',
		type: 'text',
		label: 'others.input.label.role_id',
		config: {
			hideTopLabel: false,
			multiple: true,
		},
		validation: { required: true },
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public translateService: TranslateService,
		public route: ActivatedRoute,
		public userService: UsersService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.userService.getRolesList().subscribe((result: any) => {
			this.roles.options = result.docs.map((role: Role) => {
				return {
					id: role._id,
					key: role._id,
					value: role.name,
				};
			});
			this.generateInputs();
		});
		const params = this.route.snapshot.paramMap;
		const id = params ? params.get('id') : null;
		this.userId = id || '';
		this.action = id ? 'edit' : 'create';

		if (id) {
			this.userService.getUserData(id).subscribe((result: User) => {
				this.form.get('email')?.patchValue(result.email);
				this.form.get('first_name')?.patchValue(result.first_name);
				this.form.get('last_name')?.patchValue(result.last_name);
				this.form.get('phone_number')?.patchValue(result.phone_number);
				const roles = result.roles.map((role: Role) => {
					return role._id;
				});
				this.form.get('roles')?.patchValue(roles);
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
	onSubmit = async () => {
		this.formData = this.form.value;
		this.formData.phone_number = this.form.value.phone_number.e164Number;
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
				() => {
					this.alertType = ALERT_TYPES.SUCCESS;
					this.alertMessage = 'settings.admin.users.create.user_updated_success';
					this.loading = false;
				},
				(error: HttpErrorResponse) => {
					this.loading = false;
					this.alertType = ALERT_TYPES.ERROR;
					this.alertMessage = error.error?.errors[0]?.msg;
				},
			);
		}
	};
}
