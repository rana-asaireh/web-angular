import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RemindersService } from '@v2/reminder-v2/services/reminders.service';
import { ReminderActionModel } from '@shared/models/reminder-action.model';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { Reminder } from '@shared/models/reminders.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { combineLatest } from 'rxjs';
import { REDIRECT_AFTER_TIME, REMINDER_CATEGORY, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES, REMINDERS_LIST } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { LANGUAGE } from '@shared/constants/website-settings';
import { isNotNullable } from '@shared/utilities/object';
import { REMINDERS_CATEGORY } from '@shared/constants/reminders';
import { Router } from '@angular/router';
@Component({
	selector: 'hyr-reminder-form-modal',
	templateUrl: './reminder-form-modal.component.html',
	styleUrls: ['./reminder-form-modal.component.scss'],
})
export class ReminderFormModalComponent implements OnInit {
	@Input() reminderId = '';
	@Input() reminderCategory = '';
	@Input() categoryReminderItemObjectId = '';
	reminder!: Reminder;
	formGroup: FormGroup = new FormGroup({});
	selectedAction: ReminderActionModel | undefined = { when: 'After' } as ReminderActionModel;
	description = '';
	actionsList: ReminderActionModel[] = [];
	language = LANGUAGE.EN;
	isLoading = false;
	modalSchema!: ModalWrapper;
	REMINDERS_CATEGORY = REMINDERS_CATEGORY;
	action: DynamicInput = {
		key: 'action',
		label: 'settings.reminders.action',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		config: {
			isReadOnly: !!this.reminderCategory,
		},
		options: [] as Option[],
	};

	frequencyValue: DynamicInput = {
		key: 'frequency_value',
		label: 'settings.reminders.time_value',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		options: [...Array(30).keys()].map((item: number) => {
			return {
				_id: (item + 1).toString(),
				option: (item + 1).toString(),
			};
		}),
	};

	frequencyUnit: DynamicInput = {
		key: 'frequency_unit',
		label: 'settings.reminders.hour_day_month',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		options: REMINDERS_LIST,
	};

	startFromValue: DynamicInput = {
		key: 'start_from_value',
		label: 'settings.reminders.start_from_value',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		options: [...Array(30).keys()].map((item: number) => {
			return {
				_id: (item + 1).toString(),
				option: (item + 1).toString(),
			};
		}),
	};

	startFromUnit: DynamicInput = {
		key: 'start_from_unit',
		label: 'settings.reminders.hour_day_month',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		options: REMINDERS_LIST,
	};

	limit: DynamicInput = {
		key: 'limit',
		label: 'settings.reminders.limit',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		options: [...Array(5).keys()].map((item: number) => {
			return {
				_id: (item + 1).toString(),
				option: (item + 1).toString(),
			};
		}),
	};

	enabled: DynamicInput = {
		key: 'enabled',
		label: 'settings.reminders.enabled',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};

	constructor(
		public modal: NgbActiveModal,
		private remindersService: RemindersService,
		public translateService: TranslateService,
		private toastService: ToastService,
		private modalService: NgbModal,
		private activeModal: NgbActiveModal,
		private currentUserService: CurrentUserService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.modalSchema = {
			title: this.reminderId ? 'settings.reminders.update_reminder_v2' : 'settings.reminders.set_reminder',
			submitLabel: this.reminderId ? 'others.save_changes' : 'others.submit',
		};
		this.fillFormData();
	}

	fillFormData(): void {
		combineLatest([
			this.remindersService.getActionsList(),
			...(this.reminderId ? [this.remindersService.getReminder(this?.reminderId)] : []),
		]).subscribe(([actionsList, reminder]) => {
			this.actionsList = actionsList as ReminderActionModel[];
			if (this.reminderId) {
				this.reminder = reminder as Reminder;
			}
			if (this.actionsList) {
				this.setActionsValues();
				if (this.reminder) {
					this.setReminder();
				}
			}
		});
	}

	actionChanged(event: any): void {
		this.setSelectedAction(event.event.id);
	}

	translateField(item: ReminderActionModel, key: string): string {
		return item?.translations?.[this.language]?.[key] || item?.[key];
	}

	setReminder(): void {
		this.setSelectedAction(this.reminder.action._id);
		this.formGroup.patchValue({
			action: this.reminder.action._id,
			frequency_value: this.reminder.frequency.value,
			frequency_unit: this.reminder.frequency.unit,
			start_from_value: this.reminder.start_from.value,
			start_from_unit: this.reminder.start_from.unit,
			limit: this.reminder.limit,
			enabled: this.reminder.enabled,
		});
	}

	addNewReminder(): void {
		this.remindersService
			.addNewReminder({
				action: this.formGroup.value.action,
				limit: this.formGroup.value.limit,
				enabled: this.formGroup.value.enabled,
				frequency: {
					value: this.formGroup.value.frequency_value,
					unit: this.formGroup.value.frequency_unit,
				},
				start_from: {
					value: this.formGroup.value.start_from_value,
					unit: this.formGroup.value.start_from_unit,
				},
				category: REMINDER_CATEGORY.GENERAL,
			})
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('settings.reminders.new_reminder_added_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);

				setTimeout(() => {
					this.router.navigate(['/admin/reminders']);
				}, REDIRECT_AFTER_TIME);
			});
	}

	updateReminder(): void {
		this.remindersService
			.updateReminder({
				id: this.reminderId,
				action: this.formGroup.value.action,
				limit: this.formGroup.value.limit,
				enabled: this.formGroup.value.enabled,
				frequency: {
					value: this.formGroup.value.frequency_value,
					unit: this.formGroup.value.frequency_unit,
				},
				start_from: {
					value: this.formGroup.value.start_from_value,
					unit: this.formGroup.value.start_from_unit,
				},
				category: REMINDER_CATEGORY.GENERAL,
			})
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('settings.reminders.reminder_updated_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);

				setTimeout(() => {
					this.router.navigate(['/admin/reminders']);
				}, REDIRECT_AFTER_TIME);
			});
	}

	// TODO:: to be implemented later
	showEmailTemplate(): void {
		const modal = this.modalService.open(ModalComponent, { size: 'lg' });
		modal.componentInstance.body = '';
		modal.result
			.then(
				() => {},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	setSelectedAction(actionId: string): void {
		this.selectedAction = this.actionsList.find((action: ReminderActionModel) => {
			return action._id === actionId;
		});
		this.description =
			this.selectedAction?.translations?.[this.language]?.description || this.selectedAction?.description || '';
	}

	submitReminder(): void {
		this.isLoading = true;
		this.formGroup.markAllAsTouched();
		if (this.reminderId) {
			this.remindersService
				.updateReminder({
					id: this.reminderId,
					action: this.formGroup.value.action || this.selectedAction?._id, // this.actionsList?.[0]._id represents the first action in the options, it's always selected when using action category like interview page, the backend ignores the action but has a validator that requires it.
					limit: this.formGroup.value.limit,
					enabled: this.formGroup.value.enabled,
					frequency: {
						value: this.formGroup.value.frequency_value,
						unit: this.formGroup.value.frequency_unit,
					},
					start_from: {
						value: this.formGroup.value.start_from_value,
						unit: this.formGroup.value.start_from_unit,
					},
				})
				.subscribe(
					(result: Reminder) => {
						this.toastService.show(
							this.translateService.instant('settings.reminders.reminder_updated_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
						this.isLoading = false;
						this.activeModal.close(result);
					},
					_ => (this.isLoading = false),
				);
		} else {
			this.remindersService
				.addNewReminder({
					action: this.formGroup.value.action || this.selectedAction?._id,
					limit: this.formGroup.value.limit,
					enabled: this.formGroup.value.enabled,
					frequency: {
						value: this.formGroup.value.frequency_value,
						unit: this.formGroup.value.frequency_unit,
					},
					start_from: {
						value: this.formGroup.value.start_from_value,
						unit: this.formGroup.value.start_from_unit,
					},
					...(isNotNullable(this.reminderCategory) && { category: this.reminderCategory }),
					...(isNotNullable(this.categoryReminderItemObjectId) && {
						object_id: this.categoryReminderItemObjectId,
					}),
				})
				.subscribe(
					(result: Reminder) => {
						this.toastService.show(
							this.translateService.instant('settings.reminders.new_reminder_added_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
						this.isLoading = false;
						this.activeModal.close(result);
					},
					_ => (this.isLoading = false),
				);
		}
	}

	setActionsValues(): void {
		this.action = {
			...this.action,
			options: this.actionsList.map((action: ReminderActionModel) => {
				return {
					_id: action._id,
					option: this.translateField(action, 'action'),
				};
			}),
		};

		if (this.reminderCategory) {
			if (this.reminderCategory === REMINDERS_CATEGORY.INTERVIEW) {
				this.setSelectedAction(
					this.actionsList?.find(item => item.action === 'interview reminder')?._id ||
						this.actionsList?.[1]._id,
				);
			}
		}
	}
}
