import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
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
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ALERT_TYPE } from '@shared/constants/alert';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-alerts-center-editor-form',
	templateUrl: './editor-form.component.html',
	styleUrls: ['./editor-form.component.scss'],
})
export class EditorFormComponent implements OnInit, OnChanges {
	@Input() isLoading = false;
	@Input() isDisabled = false;
	@Input() canResetTemplate = false;
	@Input() templateData: AlertTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
		email_enabled: true,
		delay: '',
	};
	@Input() alertType = ALERT_TYPE.EMAIL;
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() previewEmailClicked = new EventEmitter<AlertTemplate>();
	formGroup: FormGroup = new FormGroup({});
	editorContent = '';
	canUpdate = false;
	emailTemplateVariables: string[] = [];
	is_delay?: Boolean;
	delay_enabled?: Boolean;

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
		},
	});
	addIsDelay: InputBase<boolean> = new Checkbox({
		key: 'delay_enabled',
		label: '',
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	});
	days = [
		{ _id: '1', option: 'settings.days.one_day' },
		{ _id: '2', option: 'settings.days.two_days' },
		{ _id: '3', option: 'settings.days.three_days' },
		{ _id: '4', option: 'settings.days.four_days' },
		{ _id: '5', option: 'settings.days.five_days' },
		{ _id: '6', option: 'settings.days.six_days' },
		{ _id: '7', option: 'settings.days.seven_days' },
	];
	delay: DynamicInput = {
		key: 'delay',
		label: 'settings.days.send_after',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: this.days,
	};
	ALERT_TYPE = ALERT_TYPE;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private alertTemplatesService: AlertTemplatesService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.initForm();
		if (this.templateData) {
			this.fillFormData();
		}
	}

	initRoles(): void {
		this.initForm();
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EMAIL_TEMPLATES_UPDATE);
	}

	initForm(): void {
		if (this.formGroup) {
			this.formGroup.removeControl('subject');
			this.formGroup.removeControl('email_enabled');
			this.formGroup.removeControl('notification_enabled');
			this.formGroup.removeControl('delay');
			this.formGroup.removeControl('notification_title');
			this.alertType === ALERT_TYPE.NOTIFICATION ? this.initNotificationForm() : this.initEmailForm();
		}
	}

	initEmailForm(): void {
		if (!this.formGroup.controls.subject) {
			this.formGroup.addControl('subject', this.inputsGenerator.generateFormControl(this.subject));
		}

		if (!this.formGroup.controls.email_enabled) {
			this.alertEnabled.key = 'email_enabled';
			this.formGroup.addControl('email_enabled', this.inputsGenerator.generateFormControl(this.alertEnabled));
		}
		if (!this.formGroup.controls.addIsDelay) {
			this.addIsDelay.key = 'delay_enabled';
			this.formGroup.addControl('delay_enabled', this.inputsGenerator.generateFormControl(this.addIsDelay));
		}
	}

	initNotificationForm(): void {
		if (!this.formGroup.controls.notification_title) {
			this.subject.key = 'notification_title';
			this.subject.label = 'settings.notification_templates.notification_title';
			this.formGroup.addControl('notification_title', this.inputsGenerator.generateFormControl(this.subject));
		}

		if (!this.formGroup.controls.notification_enabled) {
			this.alertEnabled.key = 'notification_enabled';
			this.formGroup.addControl(
				'notification_enabled',
				this.inputsGenerator.generateFormControl(this.alertEnabled),
			);
		}
	}

	ngOnChanges(): void {
		this.fillFormData();
	}

	fillFormData(): void {
		this.formGroup.controls.subject?.patchValue(this.templateData.subject);
		this.formGroup.controls.email_enabled?.patchValue(!!this.templateData.email_enabled);
		this.formGroup.controls.notification_title?.patchValue(this.templateData.notification_title);
		this.formGroup.controls.notification_enabled?.patchValue(!!this.templateData.notification_enabled);
		this.editorContent =
			(this.alertType === ALERT_TYPE.NOTIFICATION
				? this.templateData.notification_content
				: (this.editorContent = this.templateData.content)) || '';
		this.emailTemplateVariables = this.templateData.email_variables.map((variable: string) => {
			return '${' + variable + '}';
		});

		this.is_delay = this.templateData.is_delay;
		if (this.templateData.delay) {
			this.formGroup.controls.delay_enabled?.patchValue(true);
			this.delay.answer = [`${this.templateData.delay}`];
			this.delay_enabled = true;
		} else {
			this.formGroup.controls.delay_enabled?.patchValue(false);
			this.delay.answer = [];
			this.delay_enabled = false;
		}
	}

	preview(): void {
		this.previewEmailClicked.emit({
			_id: this.templateData._id,
			name: this.templateData.name,
			email_variables: [...this.templateData.email_variables],
			lang: this.templateData.lang,
			subject: this.formGroup.value.subject,
			content: this.editorContent,
		});
	}

	resetEmailTemplate(): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = this.translateService.instant(
			'settings.email_templates.reset_email_confirmation_header',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.email_templates.reset_email_confirmation_body',
		);
		modalReference.result
			.then(() => {
				this.alertTemplatesService.resetEmailTemplate(this.templateData._id).subscribe((res: AlertTemplate) => {
					this.toastService.show('settings.email_templates.email_reset_success', {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.templateData.content = '';
					this.formSubmitted.emit({
						_id: res._id,
						name: res.name,
						variables: [...res.email_variables],
						lang: res.lang,
						subject: res.subject,
						content: res.content,
						email_enabled: res.email_enabled,
						notification_enabled: res.notification_enabled,
						notification_title: res.notification_title,
						notification_content: res.notification_content,
						delay: res.delay,
					});
				});
			})
			.catch(() => {});
	}

	editorContentChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	onSubmit(): void {
		const updateData = {
			...this.templateData,
		};
		if (this.alertType === ALERT_TYPE.NOTIFICATION) {
			updateData.notification_content = this.editorContent;
			updateData.notification_enabled = this.formGroup.controls.notification_enabled?.value;
			updateData.notification_title = this.formGroup.controls.notification_title?.value;
		} else {
			updateData.content = this.editorContent;
			updateData.email_enabled = this.formGroup.controls.email_enabled?.value;
			updateData.subject = this.formGroup.controls.subject?.value;
			updateData.delay = this.delay_enabled ? this.formGroup.controls.delay?.value : null;
		}
		this.formSubmitted.emit(updateData);
	}

	onCheckboxIsDelayChange(event: any) {
		if (event.target.checked) {
			this.delay_enabled = true;
		} else {
			this.delay_enabled = false;
			this.delay.answer = [];
		}
	}
}
