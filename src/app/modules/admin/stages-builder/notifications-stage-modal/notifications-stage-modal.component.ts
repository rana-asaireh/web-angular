import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { CUSTOM_EMAIL_ACTION } from '@shared/constants/stages';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { AlertTemplatesService } from '../../alert-templates/service/alert-templates.service';
import { AlertTemplate, AlertTemplateGetModel } from '@shared/models/templates';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-notifications-stage-modal',
	templateUrl: './notifications-stage-modal.component.html',
	styleUrls: ['./notifications-stage-modal.component.scss'],
})
export class NotificationsStageModalComponent implements OnInit, AfterViewInit {
	@Input() customEmails: { email: string; action: string }[] = [];
	formArray = new FormArray([new FormGroup({})]);
	keyReference = 0;
	selectedActions = new Map<number, string>();
	emailsDropdown: DynamicInput = {
		key: 'email',
		label: 'settings.stages_builder.email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
	};
	actionsDropdown!: DynamicInput;

	constructor(
		private currentUserService: CurrentUserService,
		private alertTemplatesService: AlertTemplatesService,
		public modal: NgbActiveModal,
	) {}

	ngOnInit(): void {
		this.actionsDropdown = {
			key: 'action',
			label: 'settings.stages_builder.action',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: Object.entries(CUSTOM_EMAIL_ACTION).map(action => {
				return {
					_id: action[0],
					option: action[1].translations[this.currentUserService.getCurrentLanguage().toUpperCase()],
					disabled: this.customEmails.some(email => {
						return action[0] === email.action;
					}),
				};
			}),
		};
		this.keyReference = Math.random();
		this.loadEmails();
		this.buildForm();
	}

	ngAfterViewInit(): void {
		console.log(this.customEmails);
		this.formArray.patchValue(this.customEmails);
	}

	buildForm(): void {
		if (this.customEmails.length) {
			this.formArray = new FormArray(
				this.customEmails?.map(() => {
					return new FormGroup({
						email: new FormControl(Validators.required),
						action: new FormControl(Validators.required),
					});
				}),
			);
		}
	}

	loadEmails(): void {
		this.alertTemplatesService.getCustomEmails().subscribe((emails: AlertTemplateGetModel) => {
			this.emailsDropdown.options = emails?.docs?.map((email: AlertTemplate) => {
				return {
					_id: email._id,
					option: email.name,
				};
			});
			this.keyReference = Math.random();
		});
	}

	modifyActionOption(event: { event: { id: string }; input: DynamicInput }, formIndex: number, clear: boolean): void {
		const currentForm = this.levelGroup(formIndex);
		if (event.input.options) {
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
		if (currentForm.value.email || currentForm.value.action) {
			currentForm.get('email')?.setValidators(Validators.required);
			currentForm.get('action')?.setValidators(Validators.required);
		} else {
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
	}

	deleteEmail(index: number): void {
		const value = this.levelGroup(index)?.value?.action;
		if (value) {
			this.modifyActionOption({ event: { id: value }, input: this.actionsDropdown }, index, true);
		}
		this.formArray.removeAt(index);
	}

	submit(): void {
		this.formArray.markAllAsTouched();
		if (this.formArray.valid) {
			this.modal.close(
				this.formArray.value.filter((email: { email: string; action: string }) => {
					return email.email;
				}),
			);
		}
	}
}
