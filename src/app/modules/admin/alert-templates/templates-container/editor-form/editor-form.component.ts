import { Component, EventEmitter, Input, OnChanges, OnInit, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { AlertTemplate } from '@shared/models/templates';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { AlertTemplatesService } from '../../service/alert-templates.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { ALERT_TYPE, DELAY_OPTIONS, EMAIL_TIMING_OPTIONS, REFERENCE_POINT_OPTIONS } from '@shared/constants/alert';
import { DictionaryLanguage } from '@shared/models/dictionary.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ThemeService } from '../../../settings/theme/theme.service';
import { Theme } from '@shared/models/theme.model';
import { LogoTheme } from '@shared/models/web-site-settings.model';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';
import { cloneTemplateDataObject } from '@shared/utilities/helpers';
import { Subscription } from 'rxjs';
import { DateTimeCounterModalComponent } from '../date-time-counter-modal/date-time-counter-modal.component';
@Component({
	selector: 'hyr-alerts-center-editor-form',
	templateUrl: './editor-form.component.html',
	styleUrls: ['./editor-form.component.scss'],
})
export class EditorFormComponent implements OnInit, OnChanges, OnDestroy {
	@Input() isLoading = false;
	@Input() isDisabled = false;
	@Input() canResetTemplate = false;
	@Input() isCustomTemplates = false;
	@Input() templateData: AlertTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
		email_enabled: true,
	};
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() alertType = ALERT_TYPE.EMAIL;
	@Input() dictionaryLanguages: DictionaryLanguage[] = [];
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() previewEmailClicked = new EventEmitter<AlertTemplate>();
	@Input() selectedLanguage!: string;
	@Input() backgroundColorButton!: string;
	@Input() checklistVariables: string[] = [];
	@Output() selectedLanguageChange = new EventEmitter<string>();
	isDelayShown?: Boolean;
	canUpdate = false;
	emailTemplateVariables: string[] = [];
	logo!: LogoTheme;
	subjectValue = '';
	subject: InputBase<string> = new TextBox({
		key: 'subject',
		label: 'settings.email_templates.subject',
		validation: {
			required: true,
		},
	});
	alertEnabled: InputBase<boolean> = new Checkbox({
		key: 'alert_enabled',
		label: '',
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	});

	delayEnabledToggle: DynamicInput = {
		key: 'delay_enabled_toggle',
		label: 'settings.days.is_delay_v1',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	delay: DynamicInput = {
		key: 'delay',
		label: 'settings.days.send_after',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: DELAY_OPTIONS,
		config: {
			hideTopLabel: true,
			removeControllerOnDestroy: true,
		},
		validations: {
			exists: true,
		},
	};
	automatedEmailToggle: DynamicInput = {
		key: 'enable_send_email',
		label: 'settings.email_templates.enable_automated_email',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			removeControllerOnDestroy: true,
		},
	};

	emailTiming: DynamicInput = {
		key: 'emailTiming',
		label: 'settings.email_templates.email_timing',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: EMAIL_TIMING_OPTIONS,
		config: {
			hideTopLabel: false,
			removeControllerOnDestroy: true,
		},
		validations: { exists: true },
	};

	referencePoint: DynamicInput = {
		key: 'referencePoint',
		label: 'settings.email_templates.email_trigger_based_on',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: REFERENCE_POINT_OPTIONS,
		config: {
			hideTopLabel: false,
			removeControllerOnDestroy: true,
		},
		validations: { exists: true },
	};

	emailScheduleLabel = '';
	isSendEmailEnabled?: boolean;
	ALERT_TYPE = ALERT_TYPE;
	templateDataClone: AlertTemplate | null = null;
	subscriptions: Subscription[] = [];
	editorInput: DynamicInput = {
		key: 'content',
		label: '',
		type: INPUT_BUILDER_TYPES.EDITOR,
		validations: { exists: true },
		config: {
			editorConfig: {
				shouldConvertUrl: true,
				excludedPlugins: ['fullpage'],
				removeScriptHost: false,
			},
		},
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private alertTemplatesService: AlertTemplatesService,
		private toastService: ToastService,
		private themeService: ThemeService,
	) {}

	ngOnInit(): void {
		this.getThemesSetting();
		this.initForm();
		this.initRoles();
		this.isSendEmailEnabled = this.templateData?.schedule_email_enabled ?? false;
		if (this.templateData) {
			this.fillFormData();
		}
	}

	getThemesSetting(): void {
		const themeSubscription = this.themeService.themeObservable$.subscribe((data: Theme) => {
			this.logo = data.logo;
		});
		this.subscriptions.push(themeSubscription);
	}

	initRoles(): void {
		this.initForm();
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EMAIL_TEMPLATES_UPDATE);
	}

	changeLanguage(language: string): void {
		this.saveFormDataToTemplateData();
		this.selectedLanguage = language?.toUpperCase();
		this.selectedLanguageChange.emit(this.selectedLanguage);
		this.fillFormData();
	}

	initForm(): void {
		if (this.formGroup) {
			this.formGroup.removeControl('subject');
			this.formGroup.removeControl('email_enabled');
			this.formGroup.removeControl('notification_enabled');
			this.formGroup.removeControl('notification_title');
			this.formGroup.removeControl('delay');
			this.alertType === ALERT_TYPE.NOTIFICATION ? this.initNotificationForm() : this.initEmailForm();
		}
	}

	initEmailForm(): void {
		if (!this.formGroup.controls.subject) {
			this.formGroup.addControl('subject', this.inputsGenerator.generateFormControl(this.subject));
		}

		const subjectValueSubscription = this.formGroup.controls.subject?.valueChanges.subscribe(value => {
			if (value) {
				this.subjectValue = value;
			}
		});
		this.subscriptions.push(subjectValueSubscription);

		if (!this.formGroup.controls.email_enabled) {
			this.alertEnabled.key = 'email_enabled';
			this.formGroup.addControl('email_enabled', this.inputsGenerator.generateFormControl(this.alertEnabled));
		}
	}

	initNotificationForm(): void {
		if (!this.formGroup.controls.notification_title) {
			this.subject.key = 'notification_title';
			this.subject.label = 'settings.notification_templates.notification_title';
			this.formGroup.addControl('notification_title', this.inputsGenerator.generateFormControl(this.subject));
		}
		const notificationTitleSubscription = this.formGroup.controls.notification_title?.valueChanges.subscribe(
			value => {
				if (value) {
					this.subjectValue = value;
				}
				this.subscriptions.push(notificationTitleSubscription);
			},
		);

		if (!this.formGroup.controls.notification_enabled) {
			this.alertEnabled.key = 'notification_enabled';
			this.formGroup.addControl(
				'notification_enabled',
				this.inputsGenerator.generateFormControl(this.alertEnabled),
			);
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (
			!changes.templateData?.firstChange &&
			(changes.templateData?.currentValue || changes.selectedLanguage?.currentValue)
		) {
			this.fillFormData();
		}
	}

	fillFormData(): void {
		const {
			translations = {},
			email_enabled,
			name,
			action,
			notification_translations = {},
			notification_enabled,
			email_variables = [],
			is_delay,
			is_delay_hidden,
			delay,
			schedule_email_enabled,
			schedule_email_config,
		} = this.templateData || {};

		const {
			subject,
			name: nameControl,
			action: actionControl,
			email_enabled: emailEnabledControl,
			notification_title: notificationTitleControl,
			notification_enabled: notificationEnabledControl,
			delay_enabled_toggle: delayEnabledToggleControl,
			enable_send_email: enableSendEmailControl,
			emailTiming: emailTimingControl,
			content: editorContentControl,
			dateTime,
		} = this.formGroup.controls;
		const currentFormValues = this.formGroup.getRawValue();

		subject?.patchValue(translations?.[this.selectedLanguage]?.subject || '');
		nameControl?.patchValue(name || currentFormValues.name || '');
		actionControl?.patchValue(action || currentFormValues.action || '');
		emailEnabledControl?.patchValue(!!email_enabled);
		notificationTitleControl?.patchValue(
			notification_translations?.[this.selectedLanguage]?.notification_title || '',
		);
		notificationEnabledControl?.patchValue(!!notification_enabled);
		const editorContent = this.getEditorContent({
			templateData: this.templateData,
			alertType: this.alertType,
			lang: this.selectedLanguage,
		});
		editorContentControl?.markAsUntouched();
		editorContentControl?.patchValue(editorContent);
		this.editorInput.answer = editorContent ? [editorContent] : [];

		this.subjectValue =
			this.alertType === ALERT_TYPE.NOTIFICATION
				? this.formGroup.controls.notification_title?.value || ''
				: this.formGroup.controls.subject?.value || '';
		this.emailTemplateVariables = email_variables.map((variable: string) => {
			return '${' + variable + '}';
		});
		this.isDelayShown = is_delay && !is_delay_hidden;
		delayEnabledToggleControl?.patchValue(!!delay);
		this.delayEnabledToggle.value = !!delay;
		this.automatedEmailToggle.value = !!schedule_email_enabled;
		enableSendEmailControl?.patchValue(!!schedule_email_enabled);
		this.delay.answer = !!delay ? [`${delay}`] : [];
		if (this.formGroup.controls.delay) {
			this.formGroup.controls.delay.patchValue(delay);
		}
		this.isSendEmailEnabled = !!schedule_email_enabled;

		const { when = '', reference_point = '', days = 0, hours = 0 } = schedule_email_config ?? {};
		this.emailTiming.answer = [when];
		emailTimingControl?.patchValue(when);
		this.referencePoint.answer = [reference_point];
		let dateTimeValue = `${days}d, ${hours}hr`;
		this.emailScheduleLabel = dateTimeValue;
		if (!this.templateData._id) {
			dateTimeValue = '';
		}
		dateTime?.patchValue(dateTimeValue);
	}

	preview(): void {
		const { content, subject } = this.formGroup.value;
		this.previewEmailClicked.emit({
			...this.templateData,
			translations: {
				...this.templateData.translations,
				[this.selectedLanguage]: {
					content,
					subject,
				},
			},
		});
	}

	resetEmailTemplate(): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.header = this.translateService.instant(
			'settings.email_templates.reset_email_confirmation_header',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.email_templates.reset_email_confirmation_body',
		);
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.result
			.then(() => {
				this.alertTemplatesService.resetEmailTemplate(this.templateData._id).subscribe((res: AlertTemplate) => {
					this.toastService.show('settings.email_templates.email_reset_success', {
						classname: 'bg-success text-light',
					});
					this.templateData.content = '';
					this.templateData._id = res._id;
					this.templateData.name = res.name;
					this.templateData.email_variables = [...res.email_variables];
					this.templateData.lang = res.lang;
					this.templateData.subject = res.subject;
					this.templateData.content = res.content;
					this.templateData.email_enabled = res.email_enabled;
					this.templateData.notification_enabled = res.notification_enabled;
					this.templateData.notification_title = res.notification_title;
					this.templateData.notification_content = res.notification_content;
					this.templateData.translations = res.translations;
					this.templateData.notification_translations = res.notification_translations;
					this.formGroup.controls.content?.patchValue(
						this.getEditorContent({
							templateData: this.templateData,
							alertType: this.alertType,
							lang: this.selectedLanguage,
						}),
					);
					this.formGroup.controls.subject?.patchValue(
						this.templateData?.translations?.[this.selectedLanguage]?.subject || '',
					);
					this.templateData.delay = res.delay;
				});
			})
			.catch(() => {});
	}

	getEditorContent({
		templateData,
		alertType,
		lang,
	}: {
		templateData: AlertTemplate;
		alertType: string;
		lang: string;
	}): string {
		let editorContent =
			(alertType === ALERT_TYPE.NOTIFICATION
				? templateData.notification_translations?.[lang]?.notification_content
				: templateData.translations?.[lang]?.content) || '';

		if (editorContent.includes('primary_color') && this.backgroundColorButton) {
			editorContent = replaceAllTemplateVariablesOccurrences(
				editorContent,
				'${primary_color}',
				this.backgroundColorButton,
			);
		}

		return editorContent;
	}

	onSubmit(): void {
		const updateData = {
			...this.templateData,
		};
		this.initializeScheduleEmailConfig({ updateData });
		if (this.alertType === ALERT_TYPE.NOTIFICATION) {
			updateData.notification_enabled = this.formGroup.controls.notification_enabled?.value;
			updateData.notification_title = this.formGroup.controls.notification_title?.value;
			if (!updateData.notification_translations) {
				updateData.notification_translations = {};
			}
			updateData.notification_translations[this.selectedLanguage] = {
				...updateData.notification_translations[this.selectedLanguage],
				notification_content: this.formGroup.controls.content?.value,
				notification_title: this.formGroup.controls.notification_title?.value,
			};
		} else {
			updateData.email_enabled = this.formGroup.controls.email_enabled?.value;
			if (!updateData.translations) {
				updateData.translations = {};
			}
			updateData.translations[this.selectedLanguage] = {
				...updateData.translations[this.selectedLanguage],
				content: this.formGroup.controls.content?.value,
				subject: this.formGroup.controls.subject?.value,
			};
			if (!this.templateData._id) {
				updateData.content = this.formGroup.controls.content?.value;
				updateData.subject = this.formGroup.controls.subject?.value;
			}
		}
		updateData.delay = this.templateData?.is_delay_hidden
			? this.templateData.delay
			: (this.delayEnabledToggle.value && this.formGroup.controls.delay?.value) || null;

		updateData.schedule_email_enabled = !!this.formGroup.controls?.enable_send_email?.value;
		this.formSubmitted.emit(updateData);
	}

	onCheckboxIsDelayChange() {
		this.delayEnabledToggle.value = !this.delayEnabledToggle.value;
	}

	onSendEmailCheckboxChange(): void {
		this.isSendEmailEnabled = !!this.formGroup.get('enable_send_email')?.value;
		this.templateData.schedule_email_enabled = this.isSendEmailEnabled;
	}

	cloneTemplateData(): void {
		this.templateDataClone = cloneTemplateDataObject(this.templateData);
	}
	changeEmailTiming(): void {
		this.templateData.schedule_email_config = {
			...this.templateData.schedule_email_config,
			when: this.formGroup.get(this.emailTiming.key)?.value || '',
		};
	}

	saveFormDataToTemplateData(): void {
		if (!this.formGroup || !this.templateData || !this.selectedLanguage) {
			return;
		}
		const { EMAIL, NOTIFICATION } = ALERT_TYPE;
		const { translations, notification_translations } = this.templateData;
		const editorContent = this.formGroup.controls?.content?.value || '';
		if (this.alertType === EMAIL) {
			this.templateData.translations = {
				...translations,
				[this.selectedLanguage]: {
					...translations?.[this.selectedLanguage],
					subject: this.subjectValue,
					content: editorContent,
				},
			};
			if (this.formGroup.get('enable_send_email')?.value) {
				this.saveAutomatedEmailValues();
			}
		} else if (this.alertType === NOTIFICATION) {
			this.templateData.notification_translations = {
				...notification_translations,
				[this.selectedLanguage]: {
					...notification_translations?.[this.selectedLanguage],
					notification_title: this.subjectValue,
					notification_content: editorContent,
				},
			};
		}
	}

	saveAutomatedEmailValues(): void {
		const scheduleLabel = this.emailScheduleLabel || '';
		const [daysRaw = '0', hoursRaw = '0'] = scheduleLabel.match(/\d+/g) || [];
		const days = Number(daysRaw);
		const hours = Number(hoursRaw);

		this.templateData.schedule_email_config = {
			when: this.formGroup.get('emailTiming')?.value || '',
			reference_point: this.formGroup.get('referencePoint')?.value || '',
			days,
			hours,
		};
	}

	onDateTimeClicked(): void {
		const numbers = (this.emailScheduleLabel || '').match(/\d+/g) || [];
		const days = Number(numbers[0] || 0);
		const hours = Number(numbers[1] || 0);
		const modalRef = this.modalService.open(DateTimeCounterModalComponent, { centered: true });
		modalRef.componentInstance.initialDays = days;
		modalRef.componentInstance.initialHours = hours;

		modalRef.result
			.then(({ days: modalDays, hours: modalHours }) => {
				this.emailScheduleLabel = `${modalDays}d, ${modalHours}hr`;
			})
			.catch(() => {});
	}

	initializeScheduleEmailConfig({ updateData }: { updateData: AlertTemplate }): void {
		const formValues = this.formGroup.getRawValue();
		const isSendEmailEnabled = !!formValues.enable_send_email;

		if (isSendEmailEnabled) {
			const [daysRaw = '0', hoursRaw = '0'] = (this.emailScheduleLabel || '').match(/\d+/g) || [];

			updateData.schedule_email_enabled = true;
			updateData.schedule_email_config = {
				days: Number(daysRaw),
				hours: Number(hoursRaw),
				when: formValues.emailTiming,
				reference_point: formValues.referencePoint,
			};
		} else {
			updateData.schedule_email_enabled = false;
			updateData.schedule_email_config = undefined;
		}

		Object.assign(this.templateData, {
			subject: this.subjectValue,
			content: this.formGroup.controls?.content?.value,
		});
	}

	ngOnDestroy(): void {
		this.subscriptions.forEach((sub: Subscription) => sub.unsubscribe());
	}
}
