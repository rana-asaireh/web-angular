import { Component, HostListener, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { environment } from '../../../../environments/environment';

@Component({
	selector: 'hyr-multi-factor-authentication-email-modal',
	templateUrl: './multi-factor-authentication-email-modal.component.html',
	styleUrls: ['./multi-factor-authentication-email-modal.component.scss'],
})
export class MultiFactorAuthenticationEmailModalComponent implements OnInit {
	@Input() userId = '';
	@Input() email = '';
	formGroup = new FormGroup({});
	mfa_input: DynamicInput = {
		key: 'mfa_input',
		label: '',
		placeholder: ' ',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	isCodeValid = true;
	currentDate = new Date();
	formattedEmail = '';
	CODE_TIME_TO_EXPIRE = 3;
	isLoading = false;
	modalSchema: ModalWrapper = {
		title: 'login.please_enter_2FA_code',
		submitLabel: 'others.verify',
	};
	constructor(private fb: FormBuilder, public modal: NgbActiveModal, private authService: AuthService) {}

	@HostListener('document:keydown.enter')
	enterIsPressed(): void {
		this.submit();
	}
	ngOnInit(): void {
		this.setupMFAFormArray();
		this.formatEmail();
	}

	formatEmail(): void {
		this.formattedEmail = this.email.replace(/(\w{3})[\w.-]+@([\w.]+\w)/, '$1***@$2');
	}

	setupMFAFormArray(): void {
		this.formGroup = this.fb.group({
			mfaInputs: this.fb.array(
				[1, 2, 3, 4, 5, 6].map(() => {
					return this.fb.group({ mfa_input: ['', Validators.required] });
				}),
			),
		});
	}

	get mfaInputsFormArray(): FormArray {
		return this.formGroup.get('mfaInputs') as FormArray;
	}

	timerEnded(): void {
		this.isCodeValid = false;
	}

	ResendMFACode(): void {
		this.isCodeValid = true;
		this.currentDate = new Date(); // To retrigger the counter
		this.authService.resendMultiFactorAuthentication({ user_id: this.userId }).subscribe();
	}

	submit(): void {
		this.isLoading = true;
		const values = this.mfaInputsFormArray.getRawValue();
		const allValues = values
			.map(value => {
				return value.mfa_input;
			})
			.join('');
		grecaptcha.enterprise.ready(() => {
			grecaptcha.enterprise
				.execute(environment.recaptchaSiteKey, { action: 'VERIFY_TOKEN' })
				.then((token: string) => {
					this.authService.verifyMFAEmailCode({ id: this.userId, code: allValues, token }).subscribe(
						({ code }: { code: string }) => {
							const userCode = this.authService.decrypt(code);
							if (userCode === allValues) {
								this.modal.close(true);
								this.isLoading = false;
							}
						},
						_ => (this.isLoading = false),
					);
				});
		});
	}

	pasteCodeIntoFields(event: ClipboardEvent): void {
		event.preventDefault();
		const clipboardContent = event?.clipboardData?.getData('text');
		const splittedContent = clipboardContent?.split('');
		for (let i = 0; i < this.mfaInputsFormArray.controls.length; i++) {
			const fieldFormGroup = this.mfaInputsFormArray.controls[i] as FormGroup;
			fieldFormGroup.controls.mfa_input.patchValue(splittedContent?.[i]);
		}
	}
}
