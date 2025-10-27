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
	modulesDropdown!: DynamicInput;
	idsDropdown!: DynamicInput;
	keyReference = 0;

	constructor(
		private technicalSettingsService: TechnicalSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.loadUserEmails({});
		this.loadModules();
	}

	loadModules(): void {
		this.technicalSettingsService.getModules().subscribe(modules => {
			this.modulesDropdown = {
				key: 'modules',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				label: 'technical_settings.modules',
				options: modules.map(module => ({
					_id: module.id,
					option: module.name,
				})),
				validations: { exists: true },
			};
		});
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
