import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { CUSTOM_EMAIL_ACTION } from '@shared/constants/stages';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { AlertTemplatesService } from '../../alert-templates/service/alert-templates.service';
import { AlertTemplate, AlertTemplatesResponse } from '@shared/models/templates';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { isNotNullable } from '@shared/utilities/object';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-notifications-stage-modal',
	templateUrl: './notifications-stage-modal.component.html',
	styleUrls: ['./notifications-stage-modal.component.scss'],
})
export class NotificationsStageModalComponent implements OnInit, AfterViewInit {
	@Input() customEmails: { email: string; action: string; name: string }[] = [];
	modalSchema: ModalWrapper = {
		title: 'settings.stages_builder.manage_notifications',
		withPadding: false,
		isHeaderWithBorder: true,
		isSubmitButtonShown: true,
		submitLabel: 'others.update',
		closeLabel: 'others.cancel',
		size: 'sm',
	};
	formArray = new FormArray([new FormGroup({})]);
	keyReference = 0;
	selectedActions = new Map<number, string>();
	emailDropdowns: DynamicInput[] = [];
	emailDropdown: DynamicInput = {
		key: 'email',
		label: 'settings.stages_builder.email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {},
	};
	actionDropdown!: DynamicInput;
	actionDropdowns: DynamicInput[] = [];

	constructor(
		private currentUserService: CurrentUserService,
		private alertTemplatesService: AlertTemplatesService,
		public modal: NgbActiveModal,
	) {}

	ngOnInit(): void {
		this.initializeActionDropdown();
		this.loadEmails();
		this.buildForm();
	}

	ngAfterViewInit(): void {
		this.formArray.patchValue(this.customEmails);
	}

	initializeActionDropdown(): void {
		let counter = 0;
		this.actionDropdown = {
			key: 'action',
			label: 'settings.stages_builder.action',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: Object.entries(CUSTOM_EMAIL_ACTION)
				.filter(action => !action[1]?.config?.isHidden)
				.map(action => {
					return {
						_id: action[0],
						option: action[1].translations[this.currentUserService.getCurrentLanguage().toUpperCase()],
						disabled: this.customEmails.some(email => {
							if (action[0] === email.action) {
								this.selectedActions.set(counter++, action[0]);
								return true;
							}
							return false;
						}),
					};
				}),
		};
		this.keyReference = Math.random();
	}

	buildForm(): void {
		if (this.customEmails.length) {
			this.formArray = new FormArray(
				this.customEmails?.map(() => {
					this.emailDropdowns.push({ ...this.emailDropdown, validations: { exists: true } });
					this.actionDropdowns.push({ ...this.actionDropdown, validations: { exists: true } });
					return new FormGroup({
						email: new FormControl('', Validators.required),
						action: new FormControl('', Validators.required),
					});
				}),
			);
		} else {
			this.emailDropdowns.push({ ...this.emailDropdown });
			this.actionDropdowns.push({ ...this.actionDropdown });
		}
	}

	loadEmails(): void {
		this.alertTemplatesService.getCustomEmails().subscribe((emails: AlertTemplatesResponse) => {
			this.emailDropdown.options = emails?.docs?.map((email: AlertTemplate) => {
				return {
					_id: email._id,
					option: email.name,
				};
			});
			this.emailDropdowns.forEach((dropdown, index) => {
				dropdown.options = this.emailDropdown.options;
				if (dropdown.config && this.customEmails?.[index]) {
					dropdown.config.currentOption = {
						id: 0,
						key: this.customEmails[index].email,
						value: this.customEmails[index].name,
					};
				}
			});
			this.keyReference = Math.random();
		});
	}

	modifyActionOption(
		event: { event: { id: string }; input: DynamicInput },
		formIndex: number,
		clear: boolean,
		modifyDisabledOption = true,
	): void {
		const currentForm = this.levelGroup(formIndex);
		if (event.input.options && modifyDisabledOption) {
			const oldSelectedOption = event.input.options.find(
				(option: any) => option._id === this.selectedActions.get(formIndex),
			);
			if (oldSelectedOption) {
				oldSelectedOption.disabled = false;
			}

			const currentOption = event.input.options.find((option: any) => option._id === event.event.id);
			if (currentOption) {
				this.selectedActions.set(formIndex, event.event.id);
				currentOption.disabled = true;
			}
		}
		this.keyReference = Math.random();
		if (clear) {
			currentForm?.get('action')?.patchValue(undefined);
		}
		this.changeValidation(formIndex);

		if (currentForm.value.email || currentForm.value.action) {
			this.emailDropdowns[formIndex] = { ...this.emailDropdowns[formIndex], validations: { exists: true } };
			this.actionDropdowns[formIndex] = { ...this.actionDropdowns[formIndex], validations: { exists: true } };

			currentForm.get('email')?.setValidators(Validators.required);
			currentForm.get('action')?.setValidators(Validators.required);
		} else {
			this.emailDropdowns[formIndex] = { ...this.emailDropdowns[formIndex], validations: { exists: false } };
			this.actionDropdowns[formIndex] = { ...this.actionDropdowns[formIndex], validations: { exists: false } };
			currentForm.get('action')?.clearValidators();
			currentForm.get('email')?.clearValidators();
		}
		currentForm.get('email')?.updateValueAndValidity();
		currentForm.get('action')?.updateValueAndValidity();
	}

	changeValidation(formIndex: number): void {
		const currentForm = this.levelGroup(formIndex);

		if (currentForm.value.email || currentForm.value.action) {
			this.emailDropdowns[formIndex] = { ...this.emailDropdowns[formIndex], validations: { exists: true } };
			this.actionDropdowns[formIndex] = { ...this.actionDropdowns[formIndex], validations: { exists: true } };

			currentForm.get('email')?.setValidators(Validators.required);
			currentForm.get('action')?.setValidators(Validators.required);
		} else {
			this.emailDropdowns[formIndex] = { ...this.emailDropdowns[formIndex], validations: { exists: false } };
			this.actionDropdowns[formIndex] = { ...this.actionDropdowns[formIndex], validations: { exists: false } };
			currentForm.get('action')?.clearValidators();
			currentForm.get('email')?.clearValidators();
		}
		currentForm.get('email')?.updateValueAndValidity();
		currentForm.get('action')?.updateValueAndValidity();
	}

	levelGroup(index: number): FormGroup {
		return this.formArray.controls[index] as FormGroup;
	}

	addEmail(): void {
		this.formArray.push(new FormGroup({}));
		this.emailDropdowns.push(this.emailDropdown);
		this.actionDropdowns.push(this.actionDropdown);
	}

	deleteEmail(index: number): void {
		const value = this.levelGroup(index)?.value?.action;
		if (value) {
			this.modifyActionOption({ event: { id: '' }, input: this.actionDropdown }, index, true, true);
		}
		this.formArray.removeAt(index);
		this.emailDropdowns.splice(index, 1);
		this.actionDropdowns.splice(index, 1);
	}

	submit(): void {
		this.formArray.markAllAsTouched();
		if (this.formArray.valid) {
			this.modal.close(
				(this.formArray.value as { email: string; action: string }[])
					.filter(email => {
						return email.email;
					})
					.map(email => {
						const name = this.customEmails.find(customEmail => {
							return customEmail?.email === email?.email;
						})?.name;
						return {
							email: email.email,
							action: email.action,
							...(isNotNullable(name) && { name }),
						};
					}),
			);
		}
	}
}
