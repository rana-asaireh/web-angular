import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { EmailTemplate } from '@shared/models/templates';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { EmailTemplatesService } from '../../service/email-templates.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-email-templates-editor-form',
	templateUrl: './editor-form.component.html',
	styleUrls: ['./editor-form.component.scss'],
})
export class EditorFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() isLoading = false;
	@Input() isDisabled = false;
	@Input() canResetEmail = false;
	@Input() emailData: EmailTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
		email_enabled: true,
	};
	@Input() isNotification = false;
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() previewEmailClicked = new EventEmitter<EmailTemplate>();
	editorContent = '';
	canUpdate = false;
	emailTemplateVariables: string[] = [];
	subject: InputBase<string> = new TextBox({
		key: 'subject',
		label: 'settings.email_templates.subject',
		validation: {
			required: true,
		},
	});
	emailEnabled: InputBase<boolean> = new Checkbox({
		key: 'email_enabled',
		label: '',
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private emailTemplatesService: EmailTemplatesService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.initForm();
		if (this.emailData) {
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
			this.formGroup.removeControl('notification_title');
			this.formGroup.removeControl('notification_enabled');
			if (this.isNotification) {
				this.initNotificationForm();
			} else {
				this.initEmailForm();
			}
		}
	}

	initEmailForm(): void {
		if (!this.formGroup.controls.subject) {
			this.formGroup.addControl('subject', this.inputsGenerator.generateFormControl(this.subject));
		}

		if (!this.formGroup.controls.email_enabled) {
			this.formGroup.addControl('email_enabled', this.inputsGenerator.generateFormControl(this.emailEnabled));
		}
	}

	initNotificationForm(): void {
		if (!this.formGroup.controls.notification_title) {
			this.subject.key = 'notification_title';
			this.subject.label = 'settings.notification_templates.notification_title';
			this.formGroup.addControl('notification_title', this.inputsGenerator.generateFormControl(this.subject));
		}

		if (!this.formGroup.controls.notification_enabled) {
			this.emailEnabled.key = 'notification_enabled';
			this.formGroup.addControl(
				'notification_enabled',
				this.inputsGenerator.generateFormControl(this.emailEnabled),
			);
		}
	}

	ngOnChanges(): void {
		this.fillFormData();
	}

	fillFormData(): void {
		this.formGroup.controls.subject?.patchValue(this.emailData.subject);
		this.formGroup.controls.email_enabled?.patchValue(!!this.emailData.email_enabled);
		this.formGroup.controls.notification_title?.patchValue(this.emailData.notification_title);
		this.formGroup.controls.notification_enabled?.patchValue(!!this.emailData.notification_enabled);
		if (this.isNotification) {
			this.editorContent = this.emailData.notification_content || '';
		} else {
			this.editorContent = this.emailData.content;
		}
		this.emailTemplateVariables = this.emailData.email_variables.map((variable: string) => {
			return '${' + variable + '}';
		});
	}

	preview(): void {
		this.previewEmailClicked.emit({
			_id: this.emailData._id,
			name: this.emailData.name,
			email_variables: [...this.emailData.email_variables],
			lang: this.emailData.lang,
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
				this.emailTemplatesService.resetEmailTemplate(this.emailData._id).subscribe((res: EmailTemplate) => {
					this.toastService.show('settings.email_templates.email_reset_success', {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.emailData.content = '';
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
					});
				});
			})
			.catch(() => {});
	}

	editorContentChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	onSubmit(): void {
		this.formSubmitted.emit({
			_id: this.emailData._id,
			name: this.emailData.name,
			variables: [...this.emailData.email_variables],
			lang: this.emailData.lang,
			subject: this.formGroup.value?.subject,
			content: this.editorContent,
			email_enabled: this.formGroup.controls.email_enabled?.value,
			notification_enabled: this.formGroup.controls.notification_enabled?.value,
			notification_title: this.formGroup.controls.notification_title?.value,
			notification_content: this.editorContent,
		});
	}
}
