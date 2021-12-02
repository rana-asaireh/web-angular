import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { SERVICE_PROVIDER_GROUPS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ActiveService, SmsSettings } from '@shared/models/service-provider.model';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';

@Component({
	selector: 'hyr-sms-settings',
	templateUrl: './sms-settings.component.html',
	styleUrls: ['./sms-settings.component.scss'],
})
export class SmsSettingsComponent implements OnInit {
	formGroup!: FormGroup;
	smsFormGroup!: FormGroup;
	smsServiceProvidersMap = {};
	smsInputs: InputBase[] = [];
	activeSmsService: ActiveService | undefined;
	smsEnabled = new Checkbox({
		key: 'sms_enabled',
		label: 'technical_settings.sms_enabled',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	smsApiService = new Dropdown({
		key: 'sms_api_service',
		label: 'technical_settings.sms_api_service',
		validation: {
			required: true,
		},
		options: [],
	});

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private serviceProviderService: ServiceProviderService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputGeneratorService.generateFormGroup([this.smsEnabled, this.smsApiService]);
		this.getActiveService();
	}

	getSmsServiceProviders(activeService?: ActiveService): void {
		this.serviceProviderService.getSmsServiceProviders().subscribe(smsServiceProviders => {
			this.smsApiService.options = populateDropDownItems(smsServiceProviders, 'name');
			smsServiceProviders.forEach((serviceProvider: any) => {
				this.smsServiceProvidersMap[serviceProvider._id] = serviceProvider;
			});
			this.setupSmsApiInformation(activeService?._id);
			this.onSmsEnabledChanged(activeService?.enabled);
		});
	}

	getActiveService(): void {
		this.serviceProviderService.getActiveService(SERVICE_PROVIDER_GROUPS.SMS_SERVICES).subscribe(activeService => {
			this.activeSmsService = activeService;
			if (this.activeSmsService) {
				const formValue = {
					sms_enabled: this.activeSmsService.enabled,
					sms_api_service: this.activeSmsService._id,
				};
				this.formGroup.patchValue(formValue);
			}
			this.getSmsServiceProviders(this.activeSmsService);
		});
	}

	setupSmsApiInformation(value?: string): void {
		if (this.smsFormGroup) {
			for (const key of Object.keys(this.smsFormGroup.controls)) {
				this.smsFormGroup.removeControl(key);
			}
		}
		this.smsInputs = [];
		if (value && this.smsServiceProvidersMap[value]) {
			const fields = this.smsServiceProvidersMap[value].required_fields;
			Object.keys(fields).map((fieldKey: string) => {
				const input = new TextBox({
					key: fields[fieldKey],
					label: `technical_settings.sms_api_information.${fieldKey}`,
					value: (this.activeSmsService?.required_fields || {})[fieldKey] || '',
					validation: {
						required: true,
					},
				});
				this.smsInputs.push(input);
			});
			this.smsFormGroup = this.inputGeneratorService.generateFormGroup(this.smsInputs);
			this.formGroup.setControl('sms_api_information', this.smsFormGroup);
		}
	}

	onSmsEnabledChanged(isEnabled?: boolean): void {
		const functionName: string = isEnabled ? 'enable' : 'disable';
		this.formGroup.controls.sms_api_service[functionName]();
		if (this.smsFormGroup) {
			Object.keys(this.smsFormGroup.controls).map((key: string) => {
				this.smsFormGroup.controls[key][functionName]();
			});
		}
	}

	formSubmitted(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const payload: SmsSettings = {
				sms_enabled: this.formGroup.value.sms_enabled || false,
				sms_api_service: this.formGroup.controls.sms_api_service?.value,
				sms_api_information: this.formGroup.controls.sms_api_information?.value,
			};
			this.serviceProviderService.updateSmsSettings(payload).subscribe(() => {
				this.toastService.show(this.translateService.instant('technical_settings.submitted_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		}
	}
}
