import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { TechnicalSettingsService } from '../services/technical-settings.service';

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
	websiteSettings!: WebsiteSettings;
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
		private websiteSettingsService: WebsiteSettingsService,
		private technicalSettingsService: TechnicalSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputGeneratorService.generateFormGroup([this.smsEnabled, this.smsApiService]);
		this.getWebsiteSettings();
		this.serviceProviderService.getSmsServiceProviders().subscribe(smsServiceProviders => {
			this.smsApiService.options = populateDropDownItems(smsServiceProviders, 'name');
			smsServiceProviders.forEach((serviceProvider: any) => {
				this.smsServiceProvidersMap[serviceProvider._id] = serviceProvider;
			});
			this.setupSmsApiInformation(this.websiteSettings.sms_api_service);
			this.onSmsEnabledChanged(this.websiteSettings.sms_enabled);
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(websiteSettings => {
			this.websiteSettings = websiteSettings;
			const formValue: any = {};
			formValue.sms_enabled = websiteSettings.sms_enabled;
			formValue.sms_api_service = websiteSettings.sms_api_service;
			formValue.sms_api_information = websiteSettings.sms_api_information || {};
			this.ref.detectChanges();
			this.formGroup.patchValue(formValue);
		});
	}

	setupSmsApiInformation(value: any): void {
		if (this.smsFormGroup) {
			for (const key of Object.keys(this.smsFormGroup.controls)) {
				this.smsFormGroup.removeControl(key);
			}
		}

		this.smsInputs = [];
		if (value && this.smsServiceProvidersMap[value]) {
			this.smsServiceProvidersMap[value].fields.map((field: any) => {
				const input = new TextBox({
					key: `${field}`,
					label: `technical_settings.sms_api_information.${field}`,
					value: (this.websiteSettings?.sms_api_information || {})[field] || '',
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

	onSmsEnabledChanged(value: any): void {
		const functionName: string = value ? 'enable' : 'disable';
		this.formGroup.controls.sms_api_service[functionName]();
		if (this.smsFormGroup) {
			for (const key of Object.keys(this.smsFormGroup.controls)) {
				this.smsFormGroup.controls[key][functionName]();
			}
		}
	}

	formSubmitted(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const body = {
				sms_enabled: this.formGroup.value.sms_enabled || false,
				sms_api_service: this.formGroup.controls.sms_api_service.value,
				sms_api_information: this.formGroup.controls.sms_api_information.value,
			};
			this.technicalSettingsService.setTechnicalSettings(body).subscribe(() => {
				this.toastService.show(this.translateService.instant('technical_settings.submitted_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		}
	}
}
