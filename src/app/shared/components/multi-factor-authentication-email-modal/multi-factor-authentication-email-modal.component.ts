import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AuthService } from 'src/app/modules/auth/auth.service';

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
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};
	disableResendCode = true;
	currentDate = new Date();
	formattedEmail = '';
	constructor(private fb: FormBuilder, public modal: NgbActiveModal, private authService: AuthService) {}

	ngOnInit(): void {
		this.setupMFAFormArray();
	}

	// formatEmail():void{
	// 	this.formattedEmail = this.email.slice()
	// }

	setupMFAFormArray(): void {
		this.formGroup = this.fb.group({
			mfaInputs: this.fb.array(
				[1, 2, 3, 4, 5, 6].map(() => {
					return this.fb.group({ mfa_input: [''] });
				}),
			),
		});
	}

	get mfaInputsFormArray(): FormArray {
		return this.formGroup.get('mfaInputs') as FormArray;
	}

	timerEnded(): void {
		this.disableResendCode = false;
	}

	ResendMFACode(): void {
		this.disableResendCode = true;
		this.currentDate = new Date();
		this.authService.resendMultiFactorAuthentication({ user_id: this.userId }).subscribe((data: any) => {
			console.log(data);
		});
	}

	submit(): void {
		const values = this.mfaInputsFormArray.getRawValue();
		const allValues = values
			.map(value => {
				return value.mfa_input;
			})
			.join('');
		this.authService.verifyMFAEmailCode({ id: this.userId, code: allValues }).subscribe((data: any) => {
			console.log(data);
		});
	}
}
