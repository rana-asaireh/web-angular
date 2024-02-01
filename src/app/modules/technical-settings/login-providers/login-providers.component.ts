import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ServiceProvider } from '@shared/models/service-provider.model';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';

@Component({
	selector: 'hyr-login-providers',
	templateUrl: './login-providers.component.html',
	styleUrls: ['./login-providers.component.scss'],
})
export class LoginProvidersComponent implements OnInit {
	loginProviders: ServiceProvider[] = [];
	formGroup: FormGroup = new FormGroup({});
	enabledInput = new Checkbox({
		key: 'enabled',
		label: '',
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	});

	// This map will contain the inputs for each login provider
	// key as provider name, value as array of inputs
	loginProviderInputs: { [param: string]: { [param: string]: InputBase } } = {};

	constructor(
		private serviceProviderService: ServiceProviderService,
		private inputGeneratorService: InputsGeneratorService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.serviceProviderService.getLoginProviders().subscribe(data => {
			this.loginProviders = data;
			this.initializeForm();
		});
	}

	initializeForm(): void {
		this.loginProviders.forEach(loginProvider => {
			const inputs: { [param: string]: InputBase } = {};
			const providerGroup = new FormGroup({});
			inputs.enabled = this.enabledInput;
			providerGroup.addControl('enabled', this.inputGeneratorService.generateFormControl(this.enabledInput));
			providerGroup.get('enabled')?.patchValue(!!loginProvider.enabled);
			const requiredFieldsGroup = new FormGroup({});
			Object.keys(loginProvider.required_fields).forEach(field => {
				let input;
				if (field === 'private_key') {
					input = new TextArea({
						key: field,
						label: `technical_settings.login_providers.${field}`,
					});
				} else {
					input = new TextBox({
						key: field,
						label: `technical_settings.login_providers.${field}`,
						value: loginProvider.required_fields[field],
						type: field === 'password' ? 'password' : 'text',
						validation: {
							required: true,
						},
					});
				}
				requiredFieldsGroup.addControl(input.key, this.inputGeneratorService.generateFormControl(input));
				inputs[field] = input;
			});
			providerGroup.addControl('required_fields', requiredFieldsGroup);
			this.formGroup.addControl(loginProvider.name, providerGroup);
			this.loginProviderInputs[loginProvider.name] = inputs;
			if (!loginProvider.enabled) {
				this.onEnabledChange(loginProvider, false);
			}
		});
	}

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.serviceProviderService.updateLoginProviders(this.formGroup.getRawValue()).subscribe(() => {
				this.toastService.show(this.translateService.instant('technical_settings.submitted_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		}
	}

	onEnabledChange(provider: ServiceProvider, value: boolean): void {
		const functionName = value ? 'enable' : 'disable';
		const providerGroup = this.formGroup.controls[provider.name] as FormGroup;
		const fieldsGroup = providerGroup.controls.required_fields as FormGroup;
		fieldsGroup[functionName]();
	}

	getFormGroup(provider: ServiceProvider, requiredFields: boolean): FormGroup {
		if (requiredFields) {
			return (this.formGroup.controls[provider.name] as FormGroup).controls.required_fields as FormGroup;
		} else {
			return this.formGroup.controls[provider.name] as FormGroup;
		}
	}
}
