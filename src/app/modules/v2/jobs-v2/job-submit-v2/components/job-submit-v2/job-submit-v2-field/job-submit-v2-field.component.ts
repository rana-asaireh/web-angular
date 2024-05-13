import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JobSubmitField, JobSubmitUtils } from '@shared/models/job-submit.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-job-submit-v2-field',
	templateUrl: './job-submit-v2-field.component.html',
	styleUrls: ['./job-submit-v2-field.component.scss'],
})
export class JobSubmitV2FieldComponent implements OnInit {
	@Input() form!: FormGroup;
	@Input() schema!: JobSubmitField;
	@Input() jobSubmitV2Utils!: JobSubmitUtils;
	websiteSettings!: WebsiteSettings;
	constructor(private websiteSettingsService: WebsiteSettingsService) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	ngOnInit(): void {
		this.addOptionsToDropdownList();
	}

	addOptionsToDropdownList(): void {
		if (this.schema?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && this.schema.dropdownListApiKey && this.schema) {
			console.log(this.schema.dropdownListApiKey.storeResponseInLocalKey);
			this.jobSubmitV2Utils
				.loadDropdownListOptions({
					apiKey: this.schema.dropdownListApiKey.apiKey,
					params: this.schema.dropdownListApiKey.params,
					storeResponseInLocalKey: this.schema.dropdownListApiKey.storeResponseInLocalKey,
				})
				.subscribe(data => {
					this.schema.options = data;
					this.schema = { ...this.schema };
				});
		}
	}

	checkIfFieldShown(): boolean {
		if (this.schema.showWhen) {
			return this.jobSubmitV2Utils.checkIfFieldIsShown({
				showWhenObject: this.schema.showWhen,
				websiteSettings: this.websiteSettings,
				form: this.form,
			});
		}
		return true;
	}

	dropdownChanged($event: any): void {
		if (
			this.schema.dropdownChangedKey &&
			this.jobSubmitV2Utils?.dropDownChanged?.[this.schema.dropdownChangedKey]
		) {
			this.jobSubmitV2Utils?.dropDownChanged?.[this.schema.dropdownChangedKey]({ $event, form: this.form });
		}
	}
}
