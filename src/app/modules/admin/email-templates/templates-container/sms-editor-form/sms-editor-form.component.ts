import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { EmailTemplate } from '@shared/models/email-templates';
import { ADMIN_ROLES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';

@Component({
	selector: 'hyr-sms-template-editor-form',
	templateUrl: './sms-editor-form.component.html',
	styleUrls: ['./sms-editor-form.component.scss'],
})
export class SmsEditorFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() alertType = ALERT_TYPES.ERROR;
	@Input() isLoading = false;
	@Input() isDisabled = false;
	@Input() alertMessage = '';
	@Input() successMsg = '';
	@Input() emailData: EmailTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
		sms_content: '',
		sms_enabled: false,
	};
	@Output() formSubmitted = new EventEmitter<any>();
	canUpdate = false;
	emailTemplateVariables: string[] = [];
	smsEnabled: InputBase<boolean> = new Checkbox({
		key: 'sms_enabled',
		label: 'settings.sms_templates.sms_enabled',
		config: {
			hideTopLabel: true,
		},
	});
	smsContent: InputBase<string> = new TextArea({
		key: 'sms_content',
		label: 'settings.sms_templates.sms_content',
		placeholder: 'settings.sms_templates.sms_content',
		validation: {
			required: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.initRoles();
		if (this.emailData) {
			this.fillFormData();
		}
	}

	initRoles(): void {
		if (this.formGroup) {
			if (!this.formGroup.controls.sms_content) {
				this.formGroup.addControl('sms_content', this.inputsGenerator.generateFormControl(this.smsContent));
			}

			if (!this.formGroup.controls.sms_enabled) {
				this.formGroup.addControl('sms_enabled', this.inputsGenerator.generateFormControl(this.smsEnabled));
			}

			this.formGroup.controls.sms_enabled.valueChanges.subscribe(value => {
				if (!value) {
					this.formGroup.controls.sms_content.disable();
				} else {
					this.formGroup.controls.sms_content.enable();
				}
			});
		}
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EMAIL_TEMPLATES_UPDATE);
	}

	ngOnChanges(): void {
		this.fillFormData();
	}

	fillFormData(): void {
		this.formGroup.controls.sms_content?.patchValue(this.emailData.sms_content);
		this.formGroup.controls.sms_enabled?.patchValue(this.emailData.sms_enabled || false);
		this.emailTemplateVariables = this.emailData.email_variables.map((variable: string) => {
			return '${' + variable + '}';
		});
	}

	onSubmit(): void {
		this.formSubmitted.emit({
			_id: this.emailData._id,
			sms_content: this.formGroup.controls.sms_content.value,
			sms_enabled: this.formGroup.controls.sms_enabled.value,
		});
	}
}
