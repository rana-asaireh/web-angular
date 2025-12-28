import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { SmsTemplate } from '@shared/models/templates';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { cloneTemplateDataObject } from '@shared/utilities/helpers';

@Component({
	selector: 'hyr-sms-template-editor-form',
	templateUrl: './sms-editor-form.component.html',
	styleUrls: ['./sms-editor-form.component.scss'],
})
export class SmsEditorFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() isLoading = false;
	@Input() isDisabled = false;
	@Input() smsData?: SmsTemplate;
	@Output() formSubmitted = new EventEmitter<any>();
	canUpdate = false;
	smsTemplateVariables: string[] = [];
	@Input() selectedLanguage!: string;
	@Output() selectedLanguageChange = new EventEmitter<string>();
	smsEnabled: InputBase<boolean> = new Checkbox({
		key: 'sms_enabled',
		label: '',
		config: {
			hideTopLabel: true,
			isSwitch: true,
			removeControllerOnDestroy: true,
		},
	});
	smsContent: InputBase<string> = new TextArea({
		key: 'sms_content',
		label: 'settings.sms_templates.sms_content',
		placeholder: 'settings.sms_templates.sms_content',
		validation: {
			required: true,
		},
		config: {
			removeControllerOnDestroy: true,
		},
	});
	smsTemplateDataClone?: SmsTemplate;

	constructor(private inputsGenerator: InputsGeneratorService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.initRoles();
		this.initForm();
		if (this.smsData) {
			this.cloneSmsTemplateData();
			this.fillFormData();
		}
	}

	initRoles(): void {
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EMAIL_TEMPLATES_UPDATE);
	}

	initForm(): void {
		if (this.formGroup) {
			if (!this.formGroup.controls.sms_content) {
				this.formGroup.addControl('sms_content', this.inputsGenerator.generateFormControl(this.smsContent));
			}

			if (!this.formGroup.controls.sms_enabled) {
				this.formGroup.addControl('sms_enabled', this.inputsGenerator.generateFormControl(this.smsEnabled));
			}
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.smsData?.currentValue || changes.selectedLanguage?.currentValue) {
			this.fillFormData();
		}
	}

	fillFormData(): void {
		const { sms_translations = {}, sms_enabled, email_variables = [] } = this.smsData || {};
		const currentSmsTranslation = sms_translations[this.selectedLanguage] || {};
		const { sms_content, sms_enabled: smsEnabledControl } = this.formGroup.controls;

		sms_content?.patchValue(currentSmsTranslation.sms_content || '');
		smsEnabledControl?.patchValue(sms_enabled || false);
		this.smsTemplateVariables =
			email_variables.map((variable: string) => {
				return '${' + variable + '}';
			}) || [];
	}

	onSubmit(): void {
		const updateData = {
			...this.smsData,
			_id: this.smsData?._id,
			sms_content: this.formGroup.controls.sms_content.value,
			sms_enabled: this.formGroup.controls.sms_enabled.value,
			sms_translations: {
				...this.smsData?.sms_translations,
				[this.selectedLanguage]: {
					...this.smsData?.sms_translations?.[this.selectedLanguage],
					sms_content: this.formGroup.controls.sms_content?.value,
				},
			},
		};
		this.formSubmitted.emit(updateData);
	}

	changeLanguage(language: string): void {
		this.saveSmsFormDataToTemplateData();
		this.selectedLanguage = language?.toUpperCase();
		this.selectedLanguageChange.emit(this.selectedLanguage);
		this.fillFormData();
	}

	cloneSmsTemplateData(): void {
		this.smsTemplateDataClone = cloneTemplateDataObject(this.smsData);
	}

	saveSmsFormDataToTemplateData(): void {
		if (this.smsData && this.selectedLanguage) {
			const currentTranslation = this.smsData.sms_translations?.[this.selectedLanguage] || {};
			this.smsData.sms_translations = {
				...this.smsData.sms_translations,
				[this.selectedLanguage]: {
					...currentTranslation,
					sms_content: this.formGroup.controls.sms_content?.value,
				},
			};
		}
	}
}
