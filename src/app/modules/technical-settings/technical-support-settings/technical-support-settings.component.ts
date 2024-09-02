import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TechnicalSettingsService } from '../services/technical-settings.service';
import { UserEmail } from '@shared/models/system-users.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';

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
		label: 'technical_settings.temporary_password',
		validations: { min: 9, exists: true },
	};
	keyReference = 0;

	constructor(
		private technicalSettingsService: TechnicalSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.loadUserEmails({});
	}

	loadUserEmails({ term = '' }: { term?: string }): void {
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
			this.showConfirmationModal()
				.result.then(() => {
					this.isLoading = true;
					this.technicalSettingsService
						.changeUserEmail({
							body: { email: currentEmailFormControl.value, new_email: emailFormControl.value },
						})
						.subscribe(
							() => {
								this.showSuccessToastMessage({
									message: 'technical_settings.email_changed_successfully',
								});
								this.isLoading = false;
							},
							() => {
								this.isLoading = false;
							},
						);
				})
				.catch(() => {});
		}
	}

	changeUserTemporaryPassword(): void {
		const formControls = this.formGroup.controls;
		const passwordFormControl = formControls.password;
		const currentEmailFormControl = formControls.email;
		currentEmailFormControl.markAllAsTouched();
		passwordFormControl.markAllAsTouched();
		if (passwordFormControl.valid && currentEmailFormControl.valid) {
			this.isLoading = true;
			this.technicalSettingsService
				.setTemporaryUserPassword({
					body: { email: currentEmailFormControl.value, password: passwordFormControl.value },
				})
				.subscribe(
					() => {
						this.showSuccessToastMessage({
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

	showConfirmationModal(): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});

		modalReference.componentInstance.body = this.translateService.instant(
			'technical_settings.are_you_sure_you_want_to_change_email',
		);
		modalReference.componentInstance.confirmationType = 'submit';
		return modalReference;
	}

	showSuccessToastMessage({ message }: { message: string }): void {
		this.toastService.show(this.translateService.instant(message), { classname: 'bg-success text-light' });
	}
}
