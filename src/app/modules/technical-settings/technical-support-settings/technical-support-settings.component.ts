import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TechnicalSettingsService } from '../services/technical-settings.service';
import { UserEmail } from '@shared/models/system-users.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { AuthService } from '@modules/auth/auth.service';
import { CryptoSettings } from '@shared/models/user.model';

@Component({
	selector: 'hyr-technical-support-settings',
	templateUrl: './technical-support-settings.component.html',
	styleUrls: ['./technical-support-settings.component.scss'],
})
export class TechnicalSupportSettingsComponent implements OnInit {
	EmailFormGroup = new FormGroup({});
	modelsFormGroup = new FormGroup({});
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
		config: { dropdownPosition: 'auto' },
	};
	modelsDropdown!: DynamicInput;
	idsDropdown: DynamicInput = {
		key: 'ids',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'technical_settings.object_ids',
		options: [],
		config: { multiple: true, dropdownPosition: 'auto' },
		validations: { exists: true },
	};
	keyReference = 0;
	isLoadingIds = false;
	isSubmittingDeleteQuery = false;
	encryptionSettings!: CryptoSettings;

	constructor(
		private technicalSettingsService: TechnicalSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private authService: AuthService,
	) {}

	ngOnInit(): void {
		this.loadUserEmails({});
		this.loadModules();
		this.loadCryptoSettings();
	}

	loadCryptoSettings(): void {
		this.authService.getCryptoSettings().subscribe(cryptoSettings => {
			this.encryptionSettings = cryptoSettings;
		});
	}

	loadModules(): void {
		this.technicalSettingsService.getModules().subscribe(modules => {
			this.modelsDropdown = {
				key: 'model',
				answer: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				label: 'technical_settings.models',
				options: modules.map(modelName => ({
					_id: modelName,
					option: modelName,
				})),
				validations: { exists: true },
			};
		});
	}

	modelChanged({ model }: { model: string }): void {
		this.modelsFormGroup.controls?.ids?.reset();
		this.loadIds({ model });
	}

	loadIds({ model, term }: { model: string; term?: string }): void {
		if (!model) {
			this.setIdsDropdownOption({ options: [] });
			return;
		}
		this.isLoadingIds = true;
		this.technicalSettingsService.getModulesIds({ model, term }).subscribe(
			ids => {
				this.setIdsDropdownOption({ options: ids.docs });
				this.isLoadingIds = false;
			},
			() => {
				this.isLoadingIds = false;
			},
		);
	}

	setIdsDropdownOption({ options }: { options: { _id: string; name: string }[] }): void {
		this.idsDropdown.options = options.map(({ _id, name }) => ({
			_id,
			option: name,
		}));
		this.idsDropdown.keyReference = Math.random();
	}

	deleteIds(): void {
		this.modelsFormGroup.markAllAsTouched();
		if (!this.modelsFormGroup.valid) {
			return;
		}
		const modalReference = this.showConfirmPasswordModal();
		modalReference.componentInstance.formSubmitted.subscribe(({ password }: { password: string }) => {
			modalReference.componentInstance.isLoading = true;

			const { model, ids } = this.modelsFormGroup.value;
			this.technicalSettingsService
				.deleteIdsFromModule({
					model,
					ids,
					password: this.authService.encryptValue({
						value: password,
						cryptoSettings: this.encryptionSettings,
					}),
				})
				.subscribe(
					() => {
						this.showSuccessToastMessage({
							message: 'technical_settings.ids_deleted_successfully',
						});
						modalReference.close();
						this.modelsFormGroup.controls?.ids?.reset();
						this.loadIds({ model });
					},
					() => {
						modalReference.componentInstance.isLoading = false;
					},
				);
		});
	}

	showConfirmPasswordModal(): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);

		modalReference.componentInstance.body = this.translateService.instant(
			'technical_settings.you_are_about_to_permanently_delete',
		);
		const passwordInput: DynamicInput = {
			key: 'password',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: { exists: true, isPassword: true, min: 8 },
			label: 'login.password',
			placeholder: 'login.enter_your_password',
		};
		modalReference.componentInstance.closeModalOnSubmit = false;
		modalReference.componentInstance.inputs = [passwordInput];
		modalReference.componentInstance.type = MODAL_TYPES.FORM;
		modalReference.componentInstance.confirmationType = 'submit';
		return modalReference;
	}

	loadUserEmails({ term = '' }: { term?: string }): void {
		this.technicalSettingsService.getSystemUsersEmails({ term }).subscribe(emails => {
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
		const formControls = this.EmailFormGroup.controls;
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
