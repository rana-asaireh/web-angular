import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import {
	EMAIL_REGEX,
	NATIONAL_ID_REGEX,
	NATIONAL_ID_WITHOUT_MIN_REGEX,
	PASSWORD_STRENGTH_REGEX,
} from '@shared/constants/regex';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ActivatedRoute } from '@angular/router';
import { NAME_REGEX } from '@shared/constants/general';

@Component({
	selector: 'hyr-signup-form',
	templateUrl: './signup-form.component.html',
	styleUrls: ['./signup-form.component.scss'],
})
export class SignupFormComponent implements OnInit {
	@Input() isLoading = false;
	@Output() formSubmitted = new EventEmitter<any>();

	form: FormGroup = new FormGroup({});
	formData = {};
	showNationalIdInput = false;
	passwordStrengthRegex = PASSWORD_STRENGTH_REGEX;
	MinimumnationalIdLengthErr = false;
	nationalIdWithoutRegexErr = false;
	websiteSettingsNationalIdLength!: number;
	weakPassword = true;
	nationalIdLength = '6,';
	errorMsg = '';

	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		type: 'text',
		label: 'signup.first_name',
		placeholder: 'signup.first_name_placeholder',
		validation: { required: true, pattern: NAME_REGEX, min: 2, max: 50 },
		config: {
			custom_hint: 'job_seeker.name_hint',
			custom_error_msg: [''],
		},
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		type: 'text',
		label: 'signup.last_name',
		placeholder: 'signup.last_name_placeholder',
		validation: { required: true, pattern: NAME_REGEX, min: 2, max: 50 },
		config: {
			custom_hint: 'job_seeker.name_hint',
			custom_error_msg: [''],
		},
	});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'signup.email',
		placeholder: 'signup.email_placeholder',
		validation: { required: true, pattern: EMAIL_REGEX },
	});
	password: InputBase<string> = new TextBox({
		key: 'password',
		label: 'signup.password',
		type: 'password',
		placeholder: 'signup.password_placeholder',
		validation: { required: true, min: 8 },
	});
	confirmPassword: InputBase<string> = new TextBox({
		key: 'password_confirmation',
		label: 'signup.confirm_password',
		placeholder: 'signup.confirm_password_placeholder',
		type: 'password',
		validation: { required: true, min: 8, shouldMatch: 'password' },
	});
	nationalId: InputBase<string> | undefined;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private websiteSettingsService: WebsiteSettingsService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		// generate the signup form
		this.form = this.inputsGenerator.generateFormGroup([
			this.firstName,
			this.lastName,
			this.email,
			this.password,
			this.confirmPassword,
		]);
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.showNationalIdInput = !!websiteSettings.show_national_id;
			this.nationalIdLength = websiteSettings?.national_id_length?.toString() ?? '6,';
			this.websiteSettingsNationalIdLength = websiteSettings?.national_id_length;
			if (this.showNationalIdInput) {
				this.nationalId = new TextBox({
					key: 'national_id',
					label: 'signup.national_id',
					placeholder: 'signup.national_id_placeholder',
					type: 'text',
					config: {
						custom_error_msg: this.getcustomErrorMsg(),
						custom_error_variable: parseInt(this.nationalIdLength, 10),
					},
					validation: { required: true, pattern: NATIONAL_ID_REGEX(this.nationalIdLength) },
				});
				this.form.addControl(this.nationalId.key, this.inputsGenerator.generateFormControl(this.nationalId));
			}
		});

		const queryParams = this.route.snapshot.queryParams;
		if (queryParams.token) {
			this.form.patchValue({
				[this.firstName.key]: queryParams.first_name,
				[this.lastName.key]: queryParams.last_name,
				[this.email.key]: queryParams.email,
			});
			this.form.get(this.firstName.key)?.disable();
			this.form.get(this.lastName.key)?.disable();
			this.form.get(this.email.key)?.disable();
		}
	}
	// on submit signup form will send the data to signup page
	onSubmit = () => {
		this.formData = this.form.getRawValue();
		this.formSubmitted.emit(this.formData);
		this.isLoading = true;
	};

	checkPasswordStrength(event: any): void {
		if (this.passwordStrengthRegex.test(event.control.value)) {
			// strong password
			this.errorMsg = '';
			this.weakPassword = false;
		} else {
			// weak password
			this.errorMsg = 'validation.password_strength_validation_new';
			this.weakPassword = true;
		}
	}

	validateNationalId(event: any): void {
		this.MinimumnationalIdLengthErr = parseInt(this.nationalIdLength, 10) > event.control.value.length;
		this.nationalIdWithoutRegexErr = !!NATIONAL_ID_WITHOUT_MIN_REGEX().test(event.control.value);

		if (this.nationalId && this.nationalId?.config) {
			this.nationalId.config = {
				custom_error_msg: this.getcustomErrorMsg(),
				custom_error_variable: parseInt(this.nationalIdLength, 10),
			};
		}
	}
	getcustomErrorMsg(): any {
		const errorArr = [];
		if (this.MinimumnationalIdLengthErr) {
			errorArr.push(
				this.websiteSettingsNationalIdLength
					? 'validation.should_be_num_characters'
					: 'validation.should_be_greater_than_num_characters',
			);
		}
		if (!this.nationalIdWithoutRegexErr) {
			errorArr.push('validation.should_be_a_valid_national_id');
		}
		return errorArr;
	}
}
