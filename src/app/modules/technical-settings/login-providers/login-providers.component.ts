import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ServiceProvider } from '@shared/models/service-provider.model';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-login-providers',
	templateUrl: './login-providers.component.html',
	styleUrls: ['./login-providers.component.scss'],
})
export class LoginProvidersComponent implements OnInit {
	loginProviders: ServiceProvider[] = [];
	formGroup: FormGroup = new FormGroup({});
	// This map will contain the inputs for each login provider
	// key as provider name, value as array of inputs
	loginProviderInputs: { [param: string]: { [param: string]: DynamicInput } } = {};

	constructor(
		private serviceProviderService: ServiceProviderService,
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
			const providerGroup = new FormGroup({});
			const requiredFieldsGroup = new FormGroup({});
			providerGroup.addControl('required_fields', requiredFieldsGroup);
			const { name, enabled } = loginProvider;
			this.formGroup.addControl(name, providerGroup);
			this.loginProviderInputs[name] = this.serviceProviderService.generateLoginProviderInputs({
				loginProvider,
			});
			if (!enabled) {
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
