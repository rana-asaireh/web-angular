import { Component, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { EventEmitter } from '@angular/core';
@Component({
	selector: 'hyr-change-password-form',
	templateUrl: './change-password-form.component.html',
	styleUrls: ['./change-password-form.component.scss'],
})
export class ChangePasswordFormComponent implements OnInit, OnChanges {
	@Input() isPasswordUpdated = false;
	@Input() isLoading = false;
	@Input() errorMsg = '';
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	currentPassword: InputBase<string> = new TextBox({
		key: 'currentPassword',
		type: 'password',
		label: 'job_seeker.current_password_v1',
		placeholder: 'others.enter_v2',
		validation: { required: true, min: 8 },
	});
	password: InputBase<string> = new TextBox({
		key: 'password',
		type: 'password',
		placeholder: 'others.enter_v2',
		label: 'job_seeker.new_password',
		validation: { required: true, min: 8 },
	});
	confirmPassword: InputBase<string> = new TextBox({
		key: 'confirmPassword',
		type: 'password',
		placeholder: 'others.enter_v2',
		label: 'job_seeker.confirm_new_password',
		validation: { required: true, shouldMatch: 'password', min: 8 },
	});
	formData = {};

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		// generate the reset password form
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.currentPassword,
			this.password,
			this.confirmPassword,
		]);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.isPasswordUpdated?.currentValue) {
			this.formGroup.reset();
		}
	}

	// on submit reset password form will send the data to reset password page
	onSubmit = () => {
		this.errorMsg = '';
		this.isLoading = true;
		this.formData = this.formGroup.value;
		this.formSubmitted.emit(this.formData);
	};
}
