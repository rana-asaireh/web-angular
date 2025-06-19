import {
	AfterViewInit,
	Component,
	ElementRef,
	HostListener,
	Input,
	OnInit,
	QueryList,
	ViewChildren,
} from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { RecaptchaService } from 'src/app/modules/auth/recaptcha.service';
import { ONE_NUM_REGEX } from '@shared/constants/regex';
import { handleBackspaceFocusNavigation } from '@shared/utilities/helpers';
import { isValidNumber } from '../input-builder/dynamic-input-painter/dynamic-input-painter.service';

@Component({
	selector: 'hyr-multi-factor-authentication-email-modal',
	templateUrl: './multi-factor-authentication-email-modal.component.html',
	styleUrls: ['./multi-factor-authentication-email-modal.component.scss'],
})
export class MultiFactorAuthenticationEmailModalComponent implements OnInit, AfterViewInit {
	@Input() userId = '';
	@Input() email = '';
	@ViewChildren('mfaInputs', { read: ElementRef }) mfaInputs!: QueryList<ElementRef>;
	formGroup = new FormGroup({});
	mfa_input: DynamicInput = {
		key: 'mfa_input',
		label: '',
		placeholder: ' ',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			pattern: ONE_NUM_REGEX,
			exists: true,
			maxNumberLength: 1,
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
	constructor(
		private fb: FormBuilder,
		public modal: NgbActiveModal,
		private authService: AuthService,
		private recaptchaService: RecaptchaService,
	) {}

	@HostListener('document:keydown.enter')
	enterIsPressed(): void {
		this.submit();
	}

	ngOnInit(): void {
		this.setupMFAFormArray();
		this.formatEmail();
	}

	ngAfterViewInit(): void {
		this.mfaInputs.get(0)?.nativeElement.querySelector('input')?.focus();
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
		this.recaptchaService.executeRecaptcha({ action: 'VERIFY_TOKEN' }).then(({ token }) => {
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

	handleInputFocus({ value, index }: { value: string; index: number }): void {
		if (value?.length === 1 && index < this.mfaInputsFormArray.length - 1) {
			const nextInput = this.mfaInputs.get(index + 1);
			nextInput?.nativeElement?.querySelector('input')?.focus();
		}
	}

	onInputKeyPress($event: { event: any; input: DynamicInput }): void {
		const key: number = $event?.event?.keyCode || $event?.event?.which;
		if (!isValidNumber({ value: String.fromCharCode(key) })) {
			$event.event.preventDefault();
		}
	}

	handleBackspaceKey({ index }: { index: number }): void {
		handleBackspaceFocusNavigation({ elements: this.mfaInputs.toArray(), index });
	}
}
