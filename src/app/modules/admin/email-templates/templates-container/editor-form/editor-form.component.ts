import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ALERT_TYPES } from '../../../../../shared/components/alert/alert.component';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '../../../../../shared/components/form-inputs/components/checkbox/checkbox';
import { EmailTemplate } from '../../../../../shared/models/email-templates';
import { ADMIN_ROLES } from '../../../../../shared/constants';
import { CurrentUserService } from '../../../../../shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-email-templates-editor-form',
	templateUrl: './editor-form.component.html',
	styleUrls: ['./editor-form.component.scss'],
})
export class EditorFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() alertType = ALERT_TYPES.ERROR;
	@Input() isLoading = false;
	@Input() isDisabled = false;
	@Input() alertMessage = '';
	@Input() successMsg = '';
	editorContent = '';
	canUpdate = false;
	emailTemplateVariables: string[] = [];
	@Input() emailData: EmailTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		variables: [],
	};
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() previewEmailClicked = new EventEmitter<any>();
	notifyCandidates = new Checkbox({
		key: 'notifyCandidates',
		label: 'settings.email_templates.notify_candidates',
		value: true,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	});

	subject: InputBase<string> = new TextBox({
		key: 'subject',
		label: 'settings.email_templates.subject',
		placeholder: 'settings.email_templates.subject',
		validation: {
			required: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EMAIL_TEMPLATE_UPDATE);
	}

	ngOnChanges(): void {
		this.formGroup.addControl('subject', this.inputsGenerator.generateFormControl(this.subject));
		this.formGroup.addControl('notifyCandidates', this.inputsGenerator.generateFormControl(this.notifyCandidates));

		// filling the form data
		this.formGroup.controls.subject.patchValue(this.emailData.subject);
		this.editorContent = this.emailData.content;
		this.emailTemplateVariables = this.emailData.variables.map((variable: string) => {
			return '${' + variable + '}';
		});
	}

	preview(): void {
		this.previewEmailClicked.emit({
			name: this.emailData.name,
			variables: [...this.emailData.variables],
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
			variables: [...this.emailData.variables],
			lang: this.emailData.lang,
			subject: this.formGroup.value.subject,
			content: this.editorContent,
		});
	}
}
