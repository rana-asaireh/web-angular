import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TechnicalSettingsService } from '../services/technical-settings.service';
import { UserEmail } from '@shared/models/system-users.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-technical-support-settings',
	templateUrl: './technical-support-settings.component.html',
	styleUrls: ['./technical-support-settings.component.scss'],
})
export class TechnicalSupportSettingsComponent implements OnInit {
	formGroup = new FormGroup({});
	isLoading = false;
	currentEmail: DynamicInput = {
		key: 'email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'technical_settings.user_email',
		validations: { exists: true },
	};
	email: DynamicInput = {
		key: 'new_email',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'technical_settings.new_email',
		validations: {
			isEmail: true,
			exists: true,
		},
	};
	password: DynamicInput = {
		key: 'password',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'technical_settings.temprorary_password',
		validations: { min: 9, exists: true },
	};
	keyReference = -1;

	constructor(
		private technicalSettingsService: TechnicalSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.loadUserEmails({ term: '' });
	}

	loadUserEmails({ term = '' }: { term: string }): void {
		this.technicalSettingsService.getSystemUsersEmails(term).subscribe(emails => {
			this.currentEmail.options = emails.docs.map((email: UserEmail) => {
				return {
					_id: email.email,
					option: email.email,
				};
			});
			this.keyReference = Math.random();
		});
	}

	changeUserEmail(): void {
		const formControls = this.formGroup.controls;
		const emailFormControl = formControls.new_email;
		const currentEmailFormControl = formControls.email;
		currentEmailFormControl.markAllAsTouched();
		emailFormControl.markAllAsTouched();
		if (emailFormControl.valid && currentEmailFormControl.valid) {
			this.isLoading = true;
			this.technicalSettingsService
				.changeUserEmail({ body: { email: currentEmailFormControl.value, new_email: emailFormControl.value } })
				.subscribe(
					() => {
						this.showSuccessToasMessage({ message: 'technical_settings.email_changed_successfully' });
						this.isLoading = false;
					},
					() => {
						this.isLoading = false;
					},
				);
		}
	}

	changeUserTemproraryPassword(): void {
		const formControls = this.formGroup.controls;
		const passwordfFormControl = formControls.password;
		const currentEmailFormControl = formControls.email;
		currentEmailFormControl.markAllAsTouched();
		passwordfFormControl.markAllAsTouched();
		if (passwordfFormControl.valid && currentEmailFormControl.valid) {
			this.isLoading = true;
			this.technicalSettingsService
				.setUserPassword({
					body: { email: currentEmailFormControl.value, password: passwordfFormControl.value },
				})
				.subscribe(
					() => {
						this.showSuccessToasMessage({
							message: 'technical_settings.temporary_password_set_successfully',
						});
						this.isLoading = false;
					},
					() => {
						this.isLoading = false;
					},
				);
		}
	}

	showSuccessToasMessage({ message }: { message: string }): void {
		this.toastService.show(this.translateService.instant(message), { classname: 'bg-success text-light' });
	}
}
