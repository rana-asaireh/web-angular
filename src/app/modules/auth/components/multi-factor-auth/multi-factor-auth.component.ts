import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { User } from '@shared/models/user.model';
import { AuthService } from '../../auth.service';

@Component({
	selector: 'hyr-multi-factor-auth',
	templateUrl: './multi-factor-auth.component.html',
	styleUrls: ['./multi-factor-auth.component.scss'],
})
export class MultiFactorAuthComponent implements OnInit {
	isLoading = false;
	form: FormGroup = new FormGroup({});
	isCodeNotMatched = false;
	userId: string | null = '';
	token: string | null = '';

	mfaNum: DynamicInput = {
		key: 'mfaNum',
		label: '',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			pattern: /^[0-9]{1}$/,
			exists: true,
		},
		config: {
			hideTopLabel: true,
		},
	};

	constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {}

	ngOnInit(): void {
		// TODO: To take from path header pack from backend
		// this.userId = this.activatedRoute.snapshot.paramMap.get('id');
		// this.token = this.activatedRoute.snapshot.paramMap.get('token');
		this.authService
			.resetMultiFactorAuthentication({
				userId: this.userId,
				token: this.token,
			})
			.subscribe((_: { qr_code: string; user: User }) => {
				//TODO: this.openMultiFactorAuthenticationModal(data, actions.verifyMultiFactorAuthentication);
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

	onSubmit(): void {
		let mfaCode = '';
		const mfaInputs = this.mfaNums.getRawValue();
		const confirmMfaInputs = this.confirmMfaInputs.getRawValue();

		for (let i = 0; i < mfaInputs.length; i++) {
			if (mfaInputs[i].mfaNum !== confirmMfaInputs[i].mfaNum) {
				this.isCodeNotMatched = true;
				return;
			}
			mfaCode += mfaInputs[i].mfaNum;
		}

		// sent request to reset mfa
		if (!this.isCodeNotMatched) {
			this.authService
				.verifyCode({ formGroup: { multi_factor_authentication_code: mfaCode }, user_id: this.userId || '' })
				.subscribe(
					() => {
						this.isLoading = false;
						this.router.navigateByUrl('/reset-success/mfa');
					},
					() => {
						this.isLoading = false;
					},
				);
		}
	}

	get mfaNums(): FormArray {
		return this.form.get('mfaInputs') as FormArray;
	}
	get confirmMfaInputs(): FormArray {
		return this.form.get('confirmMfaInputs') as FormArray;
	}

	mfAFormGroup(index: number): FormGroup {
		return this?.mfaNums?.controls?.[index] as FormGroup;
	}
}
