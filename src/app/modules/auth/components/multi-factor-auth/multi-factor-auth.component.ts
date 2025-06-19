import { Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { User } from '@shared/models/user.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { AuthService } from '../../auth.service';
import { RecaptchaService } from '../../recaptcha.service';
import { ONE_NUM_REGEX } from '@shared/constants/regex';
import { handleBackspaceFocusNavigation } from '@shared/utilities/helpers';
import {
	handleMfaInputOverwrite,
	numericRegexCheck,
} from '@shared/components/input-builder/dynamic-input-painter/dynamic-input-painter.service';
@Component({
	selector: 'hyr-multi-factor-auth',
	templateUrl: './multi-factor-auth.component.html',
	styleUrls: ['./multi-factor-auth.component.scss'],
})
export class MultiFactorAuthComponent implements OnInit, OnDestroy {
	@ViewChildren('mfaInputs', { read: ElementRef }) mfaInputs!: QueryList<ElementRef>;
	@ViewChildren('mfaConfirmInputs', { read: ElementRef }) mfaConfirmInputs!: QueryList<ElementRef>;
	isLoading = false;
	form: FormGroup = new FormGroup({});
	isMfaUpdated = false;
	userId: string | null = '';
	token: string | null = '';
	mfaNum: DynamicInput = {
		key: 'mfaNum',
		label: '',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		placeholder: ' ',
		validations: {
			pattern: ONE_NUM_REGEX,
			exists: true,
			maxNumberLength: 1,
		},
		config: {
			hideTopLabel: true,
		},
	};
	qrCode!: string;
	MFA_NUMBER_OF_INPUTS = 6;
	constructor(
		private fb: FormBuilder,
		private authService: AuthService,
		private activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private recaptchaService: RecaptchaService,
	) {}

	ngOnInit(): void {
		this.recaptchaService.loadScript();
		// TODO: To take from path header pack from backend
		this.userId = this.activatedRoute.snapshot.paramMap.get('id');
		this.token = this.activatedRoute.snapshot.paramMap.get('token');
		this.authService
			.resetMultiFactorAuthentication({
				userId: this.userId || '',
				token: this.token || '',
			})
			.subscribe((response: { qr_code: string; user: User }) => {
				this.qrCode = response.qr_code;
			});

		this.form = this.fb.group({
			mfaInputs: this.fb.array(
				[1, 2, 3, 4, 5, 6].map(() => {
					return this.fb.group({ mfaNum: [''] });
				}),
			),
			confirmMfaInputs: this.fb.array(
				[1, 2, 3, 4, 5, 6].map(() => {
					return this.fb.group({ mfaNum: [''] });
				}),
			),
		});
	}

	get mfaNums(): FormArray {
		return this.form.get('mfaInputs') as FormArray;
	}
	get confirmMfaInputs(): FormArray {
		return this.form.get('confirmMfaInputs') as FormArray;
	}

	onSubmit(): void {
		let mfaCode = '';
		let isCodeNotMatched = false;
		const mfaInputs = this.mfaNums.getRawValue();
		const confirmMfaInputs = this.confirmMfaInputs.getRawValue();

		for (let i = 0; i < mfaInputs.length; i++) {
			if (mfaInputs[i].mfaNum !== confirmMfaInputs[i].mfaNum) {
				isCodeNotMatched = true;
				this.toastService.show('reset_multi_factor_authentication.mfa_not_matched_key', {
					classname: 'bg-danger text-light',
				});
				return;
			}
			mfaCode += mfaInputs[i].mfaNum;
		}

		// sent request to reset mfa
		if (!isCodeNotMatched) {
			this.recaptchaService.executeRecaptcha({ action: 'VERIFY_TOKEN' }).then(({ token }) => {
				this.authService
					.verifyCode({
						formGroup: { multi_factor_authentication_code: mfaCode },
						user_id: this.userId || '',
						token,
					})
					.subscribe(
						() => {
							this.isLoading = false;
							this.isMfaUpdated = true;
						},
						() => {
							this.isLoading = false;
						},
					);
			});
		}
	}

	mfaInputUpdated({ event, index }: { event: KeyboardEvent; index: number }): void {
		const control = this.mfaNums.at(index).get('mfaNum');
		handleMfaInputOverwrite({ event, control });
	}

	mfaConfirmInputUpdated({ event, index }: { event: KeyboardEvent; index: number }): void {
		const control = this.confirmMfaInputs.at(index).get('mfaNum');
		handleMfaInputOverwrite({ event, control });
	}

	focusNext($event: any, index: number): void {
		const nextElementSiblingId = 'mfa' + (index + 1);
		const nextInputToFocusOn = document?.querySelector(`.${nextElementSiblingId} input`);
		if (numericRegexCheck({ value: $event?.event?.control?.value }) && nextInputToFocusOn) {
			(nextInputToFocusOn as HTMLElement)?.focus();
		}
	}

	handleBackspaceKeyMfaInputs({ index }: { index: number }): void {
		handleBackspaceFocusNavigation({ elements: this.mfaInputs.toArray(), index });
	}

	handleBackspaceKeyMfaConfirmInputs({ index }: { index: number }): void {
		handleBackspaceFocusNavigation({ elements: this.mfaConfirmInputs.toArray(), index });
	}

	ngOnDestroy(): void {
		this.recaptchaService.removeRecaptchaScript();
	}
}
