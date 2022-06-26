import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { EmailTemplate } from '@shared/models/templates';
import { ADMIN_ROLES } from '@shared/constants/roles.ts';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';

@Component({
	selector: 'hyr-email-templates-editor-form',
	templateUrl: './editor-form.component.html',
	styleUrls: ['./editor-form.component.scss'],
})
export class EditorFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() isLoading = false;
	@Input() isDisabled = false;
	@Input() emailData: EmailTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
		email_enabled: true,
	};
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() previewEmailClicked = new EventEmitter<EmailTemplate>();
	editorContent = '';
	canUpdate = false;
	emailTemplateVariables: string[] = [];
	subject: InputBase<string> = new TextBox({
		key: 'subject',
		label: 'settings.email_templates.subject',
		placeholder: 'settings.email_templates.subject',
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

	constructor(private inputsGenerator: InputsGeneratorService, private currentUserService: CurrentUserService) {}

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
			if (!this.formGroup.controls.subject) {
				this.formGroup.addControl('subject', this.inputsGenerator.generateFormControl(this.subject));
			}

			if (!this.formGroup.controls.email_enabled) {
				this.formGroup.addControl('email_enabled', this.inputsGenerator.generateFormControl(this.emailEnabled));
			}
		}
	}

	ngOnChanges(): void {
		this.fillFormData();
	}

	fillFormData(): void {
		this.formGroup.controls.subject?.patchValue(this.emailData.subject);
		this.formGroup.controls.email_enabled?.patchValue(!!this.emailData.email_enabled);
		this.editorContent = this.emailData.content;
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

	editorContentChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	onSubmit(): void {
		this.formSubmitted.emit({
			_id: this.emailData._id,
			name: this.emailData.name,
			variables: [...this.emailData.email_variables],
			lang: this.emailData.lang,
			subject: this.formGroup.value.subject,
			content: this.editorContent,
			email_enabled: this.formGroup.controls.email_enabled.value,
		});
	}
}
