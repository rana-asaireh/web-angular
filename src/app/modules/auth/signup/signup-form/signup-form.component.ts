import { AfterViewInit, ChangeDetectorRef, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import {
	NATIONAL_ID_REGEX,
	PASSWORD_STRENGTH_REGEX,
	REDIRECT_AFTER_TIME,
	NATIONAL_ID_WITHOUT_MIN_REGEX,
} from '@shared/constants/general';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { AuthService } from '../../auth.service';
import { environment } from 'src/environments/environment';
import { UserData, User, SignupData } from '@shared/models/user.model';
import { NAME_REGEX } from '@shared/constants/regex';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { RecaptchaService } from '../../recaptcha.service';

@Component({
	selector: 'hyr-signup-form',
	templateUrl: './signup-form.component.html',
	styleUrls: ['./signup-form.component.scss'],
})
export class SignupFormComponent implements OnInit, AfterViewInit, OnDestroy {
	errorMsg = '';
	isLoading = false;
	registrationFormId: string | null = '';
	registrationFormData: RegistrationForm | undefined;
	form: FormGroup = new FormGroup({});
	formData = {};
	showNationalIdInput = false;
	passwordStrengthRegex = PASSWORD_STRENGTH_REGEX;
	nationalIdLengthErr = false;
	nationalIdWithoutRegexErr = false;
	websiteSettingsNationalIdLength!: number;
	weakPassword = true;
	nationalIdLength = '6,';
	@ViewChild('CheckboxLabelTemplate') CheckboxLabelTemplateRef!: TemplateRef<any>;
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		type: 'text',
		label: 'signup.first_name',
		placeholder: 'others.enter_v2',
		validation: { required: true, pattern: NAME_REGEX, min: 2, max: 50 },
		config: {
			custom_hint: 'job_seeker.name_hint',
		},
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		type: 'text',
		label: 'signup.last_name',
		placeholder: 'others.enter_v2',
		validation: { required: true, pattern: NAME_REGEX, min: 2, max: 50 },
		config: {
			custom_hint: 'job_seeker.name_hint',
		},
	});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'signup.email',
		placeholder: 'others.enter_v2',
		validation: { required: true },
	});
	password: InputBase<string> = new TextBox({
		key: 'password',
		label: 'signup.password',
		type: 'password',
		placeholder: 'others.enter_v2',
		validation: { required: true, min: 8 },
	});
	confirmPassword: InputBase<string> = new TextBox({
		key: 'password_confirmation',
		label: 'signup.confirm_password',
		placeholder: 'others.enter_v2',
		type: 'password',
		validation: { required: true, min: 8, shouldMatch: 'password' },
	});
	mobileNumber: InputBase<string> = new PhoneInput({
		key: 'phone_number',
		label: 'others.input.label.mobile',
		placeholder: 'others.enter_v2',
		type: 'phone-input',
	});
	gender: InputBase<string> = new Dropdown({
		key: 'gender',
		value: '',
		label: 'job_seeker.gender',
		placeholder: 'others.select',
	});
	dateOfBirth: InputBase<string> = new Datepicker({
		key: 'date_of_birth',
		label: 'job_seeker.date_of_birth',
		placeholder: 'others.select',
		value: '',
		type: 'date',
		config: { dateType: 'single' },
	});

	acceptDataCollectionCheckbox: DynamicInput = {
		key: 'acceptDataCollection',
		label: 'signup.i_agree_to_the_use_of_my_information_full_sentence',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: { hideTopLabel: true, showRequiredValidation: true },
		validations: { exists: true },
	};

	agreeOfPrivacyPolicyCheckbox: DynamicInput = {
		key: 'agreeOfPrivacyPolicy',
		label: '',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: { hideTopLabel: true, labelTemplate: this.CheckboxLabelTemplateRef },
		validations: { exists: true },
	};
	nationalId: InputBase<string> | undefined;
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private websiteSettingsService: WebsiteSettingsService,
		private authService: AuthService,
		private router: Router,
		private toastService: ToastService,
		private translationService: TranslateService,
		private route: ActivatedRoute,
		public currentUserService: CurrentUserService,
		private ref: ChangeDetectorRef,
		private recaptchaService: RecaptchaService,
	) {}

	ngOnInit(): void {
		this.registrationFormId = this.route.snapshot.queryParamMap.get('id');
		this.recaptchaService.loadScript().then();
		if (this.currentUserService.isCurrentUserLoggedIn()) {
			this.router.navigate([this.currentUserService.getUserDefaultPage()]);
		}

		if (this.registrationFormId) {
			this.getRegistrationFormMainData(this.registrationFormId);
		}
		// generate the signup form
		this.form = this.inputsGenerator.generateFormGroup([
			this.firstName,
			this.lastName,
			this.email,
			this.password,
			this.confirmPassword,
		]);
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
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

	ngAfterViewInit(): void {
		if (this.agreeOfPrivacyPolicyCheckbox.config) {
			this.agreeOfPrivacyPolicyCheckbox.config.labelTemplate = this.CheckboxLabelTemplateRef;
			this.agreeOfPrivacyPolicyCheckbox = { ...this.agreeOfPrivacyPolicyCheckbox };
			this.ref.detectChanges();
		}
	}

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
	signupFormSubmitted = () => {
		grecaptcha.enterprise.ready(() => {
			grecaptcha.enterprise.execute(environment.recaptchaSiteKey, { action: 'SIGNUP' }).then((token: any) => {
				const signupData = this.form.getRawValue();
				signupData.token = token;
				this.submitSignup(signupData);
			});
		});
	};

	checkAcceptTermsValue(event: { event: { control: FormControl } }): void {
		if (!event.event.control.value) {
			event.event.control.patchValue(undefined);
		}
	}

	submitSignup = (signupData: any) => {
		this.isLoading = true;
		if (this.registrationFormId) {
			signupData.registration_form = this.registrationFormId;
		}
		signupData.uae_pass_token = this.route.snapshot.queryParams?.token;
		this.encryptPasswords(signupData);
	};

	signupJobseeker(signupData: SignupData): void {
		signupData.confirmation_date = yearMonthDay(generateDateObject(new Date()));
		this.authService.signupJobseeker(signupData).subscribe(
			(userData: UserData | User) => {
				if ('token' in userData && userData?.token) {
					this.toastService.show(
						this.translationService.instant('signup.account_created_and_linked_with_uae_pass'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.authService.onLoginPassed();
				} else {
					this.toastService.show(this.translationService.instant('signup.created_successfully_new'), {
						classname: 'bg-success text-light',
					});
					// redirect to login after success
					setTimeout(() => {
						this.isLoading = false;
						this.router.navigate(['/auth']);
					}, REDIRECT_AFTER_TIME);
				}
			},
			_ => {
				this.isLoading = false;
			},
		);
	}

	getRegistrationFormMainData(registrationFormId: string): void {
		this.authService.getRegistrationFormMainData(registrationFormId).subscribe((data: RegistrationForm) => {
			this.registrationFormData = data;
		});
	}
	validateNationalId(event: any): void {
		this.nationalIdLengthErr = parseInt(this.nationalIdLength, 10) !== event.control.value.length;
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
		if (this.nationalIdLengthErr) {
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

	encryptPasswords(signupData: SignupData): void {
		this.authService.getCryptoSettings().subscribe(encryptionSettings => {
			signupData.password = this.authService.encryptValue({
				value: signupData.password,
				cryptoSettings: encryptionSettings,
			});
			signupData.password_confirmation = this.authService.encryptValue({
				value: signupData.password_confirmation,
				cryptoSettings: encryptionSettings,
			});

			this.signupJobseeker(signupData);
		});
	}

	ngOnDestroy(): void {
		this.recaptchaService.removeRecaptchaScript();
	}
}
