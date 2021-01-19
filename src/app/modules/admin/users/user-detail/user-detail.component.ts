import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { UsersService } from '../services/users.service';
import { Role, RouteParams, User } from 'src/app/shared/models/user.model';
import { map } from 'rxjs/operators';
import { forkJoin, Observable } from 'rxjs';
import { PhoneInput } from 'src/app/shared/components/form-inputs/components/phone-input/phone-input';
import { HttpErrorResponse } from '@angular/common/http';
import { ThisReceiver } from '@angular/compiler';
import { ALERT_TYPES } from 'src/app/shared/components/alert/alert.component';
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
	errors: any = []
	public form: FormGroup = new FormGroup({});
	formData = {roles: [], phone_number: ''};
	first_name: InputBase<string> = new TextBox({
		key: 'first_name',
		type: 'text',
		label: 'others.input.label.first_name',
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
	});
	last_name: InputBase<string> = new TextBox({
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
	mobile_number: InputBase<string> = new PhoneInput({
		key: 'phone_number',
		type: 'phone-input',
		label: 'others.input.label.mobile',
		config: {
			hideTopLabel: false,
		},
		value: ''
	});

	roles: InputBase<string> = new Dropdown({
		key: 'role_id',
		type: 'text',
		label: 'others.input.label.role_id',
		config: {
			hideTopLabel: false,
		},

		validation: { required: true },
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public translateService: TranslateService,
		public route: ActivatedRoute,
		public userService: UsersService,
		private router:Router
	) {}

	async ngOnInit() {
		this.generateInputs();
		this.userService.getRolesList().subscribe((result: any)=> {
			this.roles.options = result.docs.map((role: Role) => {
				return {
					id: role._id,
					key: role._id,
					value: this.translateService.instant(`settings.admin.roles.${role.name}`),
				};
			});
		this.generateInputs();
		});
		const params = this.route.snapshot.paramMap;
		const id = params ? params.get('id') : null;
		this.userId = id || '';
		this.action = id ? 'edit' : 'create';

		if (id) {
			this.userService.getUserData(id).subscribe((result: User)=> {
				this.email.value = result.email;
				this.first_name.value = result.first_name;
				this.last_name.value = result.last_name;
				this.mobile_number.value = result.phone_number;
				this.roles.value = result.roles[0]._id;
				this.generateInputs();
			})
		}
	
	}
	generateInputs () {
		this.form = this.inputsGenerator.generateFormGroup([
			this.first_name,
			this.last_name,
			this.email,
			this.mobile_number,
			this.roles,
		]);
	}
	onSubmit = async () => {
		this.formData = this.form.value;
		this.formData.phone_number = this.form.value.phone_number.e164Number;
		if (this.action === 'create') {
			this.loading = true;
			this.userService.createUser(this.formData).subscribe(result => {
				this.router.navigate(['/admin/users'], {queryParams: {status: 'success', action: 'user_created_success'}})
			},
			(error: HttpErrorResponse)=> {
				this.loading= false;
				this.errors = error.error?.errors;
				console.log(error);
			});
		} else if (this.action === 'edit') {
			this.loading = true;
			this.userService.updateUser(this.userId, this.formData).subscribe(result => {
				this.alertType = ALERT_TYPES.SUCCESS;
				this.alertMessage = 'settings.admin.users.create.user_updated_success';
				this.loading= false;
			},
			(error: HttpErrorResponse)=> {
				this.loading= false;
				this.alertType = ALERT_TYPES.ERROR;
				this.alertMessage = error.error?.errors[0]?.msg;
			});
		}
	};
}
