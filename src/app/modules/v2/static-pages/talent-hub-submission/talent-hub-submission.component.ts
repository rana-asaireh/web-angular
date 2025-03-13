import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { URL_REGEX } from '@shared/constants/regex';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TalentHubService } from '../services/talent-hub.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { environment } from 'src/environments/environment';
import { RecaptchaService } from 'src/app/modules/auth/recaptcha.service';
import { NUMBERS_REGEX } from '@shared/constants/general';

@Component({
	selector: 'hyr-talent-hub-submission',
	templateUrl: './talent-hub-submission.component.html',
	styleUrls: ['./talent-hub-submission.component.scss'],
})
export class TalentHubSubmissionComponent implements OnInit, OnDestroy {
	formGroup = new FormGroup({});
	saving = false;
	isSuccess = false;
	nameInput: DynamicInput = {
		key: 'name',
		label: 'talent_hub.name',
		placeholder: 'talent_hub.name_placeholder',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	alreadyRegisteredInput: DynamicInput = {
		key: 'already_registered',
		label: 'talent_hub.already_registered',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		validations: {
			exists: true,
		},
		options: [
			{
				_id: 'true',
				option: 'true',
				label: 'others.yes',
			},
			{
				_id: 'false',
				option: 'false',
				label: 'others.no',
			},
		],
	};
	companyRegisterInput: DynamicInput = {
		key: 'company_register',
		label: 'talent_hub.company_register',
		placeholder: 'talent_hub.company_register_placeholder',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
			pattern: NUMBERS_REGEX,
		},
		config: {
			custom_error_msg: ['talent_hub.numbers_only'],
		},
	};
	contactPersonInput: DynamicInput = {
		key: 'contact_person',
		label: 'talent_hub.contact_person',
		placeholder: 'talent_hub.contact_person_placeholder',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	phoneNumberInput: DynamicInput = {
		key: 'phone_number',
		label: 'talent_hub.phone_number',
		type: INPUT_BUILDER_TYPES.PHONE,
		validations: {
			exists: true,
		},
	};
	emailInput: DynamicInput = {
		key: 'email',
		label: 'talent_hub.email',
		placeholder: 'talent_hub.email_placeholder',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
			isEmail: true,
		},
	};
	websiteInput: DynamicInput = {
		key: 'website',
		label: 'talent_hub.website',
		placeholder: 'talent_hub.website_placeholder',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			pattern: URL_REGEX,
		},
	};
	companySizeInput: DynamicInput = {
		key: 'company_size',
		label: 'talent_hub.company_size',
		placeholder: 'talent_hub.company_size_placeholder',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.HUB_COMPANY_SIZE,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		validations: {
			exists: true,
		},
	};
	companyFieldInput: DynamicInput = {
		key: 'company_field',
		label: 'talent_hub.company_field',
		placeholder: 'talent_hub.company_field_placeholder',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	communicationChannelInput: DynamicInput = {
		key: 'communication_channel',
		label: 'talent_hub.communication_channel',
		placeholder: 'talent_hub.communication_channel_placeholder',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.COMMUNICATION_CHANNEL,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		validations: {
			exists: true,
		},
	};

	constructor(
		private translateService: TranslateService,
		private talentHubService: TalentHubService,
		private toastService: ToastService,
		private recaptchaService: RecaptchaService,
	) {}

	ngOnInit(): void {
		this.recaptchaService.loadScript();
	}

	saveSubmission(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}

		this.saving = true;
		grecaptcha.enterprise.ready(() => {
			grecaptcha.enterprise
				.execute(environment.recaptchaSiteKey, { action: 'HUB_SUBMISSION' })
				.then((token: String) => {
					const formValue = this.formGroup.value;
					formValue.token = token;
					this.talentHubService.create(formValue).subscribe(
						() => {
							this.toastService.show(this.translateService.instant('talent_hub.submission_successful'), {
								classname: 'bg-success text-light',
							});
							this.formGroup.reset();
							this.saving = false;
							this.isSuccess = true;
						},
						() => {
							this.saving = false;
						},
					);
				})
				.catch(() => {
					this.saving = false;
				});
		});
	}

	ngOnDestroy(): void {
		this.recaptchaService.removeRecaptchaScript();
	}
}
