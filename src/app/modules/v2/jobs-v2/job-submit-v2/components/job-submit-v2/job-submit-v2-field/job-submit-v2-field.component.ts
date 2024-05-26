import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JobSubmitField, JobSubmitUtils } from '@shared/models/job-submit.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-job-submit-v2-field',
	templateUrl: './job-submit-v2-field.component.html',
	styleUrls: ['./job-submit-v2-field.component.scss'],
})
export class JobSubmitV2FieldComponent implements OnInit {
	@Input() form!: FormGroup;
	@Input() schema!: JobSubmitField;
	@Input() jobSubmitV2Utils!: JobSubmitUtils;
	visibilitySchema?: DynamicInput;
	websiteSettings!: WebsiteSettings;
	hideTopLabel = false;
	constructor(private websiteSettingsService: WebsiteSettingsService) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	ngOnInit(): void {
		this.addOptionsToDropdownList();
		// this.visibilitySchema = {
		// 	key: `is${this.schema.key}Visible`,
		// 	label: 'man_power_plan.visibility',
		// 	type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		// 	value: false,
		// 	config: {
		// 		labelClasses: 'mx-0 ',
		// 		hideTopLabel: true,
		// 		isSwitch: true,
		// 		switchSize: 'sm',
		// 	},
		// };
		// this.hideTopLabel = this.schema.config?.hideTopLabel || false;
		// this.schema.config = { ...this.schema.config, hideTopLabel: true };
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
					this.schema.options = [...(this.schema.options || []), ...data];
					this.schema = { ...this.schema };
				});
		}
	}

	actionChanged($event: any, type: string): void {
		console.log($event, type);
		if (this.schema.actionChangedKey && this.jobSubmitV2Utils?.actionChanged?.[this.schema.actionChangedKey]) {
			this.jobSubmitV2Utils?.actionChanged?.[this.schema.actionChangedKey]({ $event, form: this.form });
		}
	}

	checkIfDisabled(): boolean {
		if (this.schema.hasPermissionToEdit) {
			return this.jobSubmitV2Utils.hasEditHandler?.[this.schema.hasPermissionToEdit]();
		}
		return false;
	}
}
