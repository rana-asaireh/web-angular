import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JobSubmitField, JobSubmitUtils } from '@shared/models/job-submit.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Option, SearchEvent } from '@shared/models/dynamic-input.model';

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
	hideTopLabel = false;
	cloneSChema!: JobSubmitField;
	constructor(private websiteSettingsService: WebsiteSettingsService) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	ngOnInit(): void {
		this.addOptionsToDropdownList();
	}

	addOptionsToDropdownList(): void {
		if (this.schema?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && this.schema.dropdownListApiKey && this.schema) {
			console.log(this.schema);

			this.jobSubmitV2Utils
				.loadDropdownListOptions({
					apiKey: this.schema.dropdownListApiKey.apiKey,
					params: this.schema.dropdownListApiKey.params,
					storeResponseInLocalKey: this.schema.dropdownListApiKey.storeResponseInLocalKey,
					patchValueByDefault: this.schema.dropdownListApiKey.patchValueByDefault,
					key: this.schema.key,
					form: this.form,
				})
				.subscribe(data => {
					data?.list?.forEach((item: Option) => {
						if (this.schema.options?.findIndex(option => item._id === option._id) === -1) {
							this.schema.options?.push(item);
						}
					});
					if (this.schema.dropdownListApiKey) {
						this.schema.dropdownListApiKey = {
							...this.schema.dropdownListApiKey,
							lastPageScrolledTo: data.nextPage || 1,
						};
					}
					this.schema = { ...this.schema };
				});
		}
	}

	dropdownSearched({ $event }: { $event: SearchEvent }) {
		if (this.schema?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && this.schema.dropdownListApiKey && this.schema) {
			this.schema.dropdownListApiKey.lastPageScrolledTo = 1;
			this.jobSubmitV2Utils
				.loadDropdownListOptions({
					apiKey: this.schema.dropdownListApiKey.apiKey,
					params: {
						...this.schema.dropdownListApiKey.params,
						[this.schema.dropdownListApiKey.searchKey ?? 'name']: $event.data.term,
						page: this.schema?.dropdownListApiKey?.lastPageScrolledTo,
					},
					storeResponseInLocalKey: this.schema.dropdownListApiKey.storeResponseInLocalKey,
					patchValueByDefault: this.schema.dropdownListApiKey.patchValueByDefault,
					key: this.schema.key,
					form: this.form,
				})
				.subscribe(data => {
					data.list.forEach((item: Option) => {
						if (this.schema.options?.findIndex(option => item._id === option._id) === -1) {
							this.schema.options?.push(item);
						}
					});
					if (this.schema.dropdownListApiKey) {
						this.schema.dropdownListApiKey = {
							...this.schema.dropdownListApiKey,
							lastPageScrolledTo: data.nextPage || 1,
						};
					}
					this.schema = { ...this.schema };
				});
		}
	}

	actionChanged($event: any, type: string): void {
		if (this.schema.actionChangedKey && this.jobSubmitV2Utils?.actionChanged?.[this.schema.actionChangedKey]) {
			this.jobSubmitV2Utils?.actionChanged?.[this.schema.actionChangedKey]({ $event, form: this.form, type });
		}
	}

	checkIfDisabled(): boolean {
		if (this.schema.hasPermissionToEdit) {
			return this.jobSubmitV2Utils.hasEditHandler?.[this.schema.hasPermissionToEdit]({ form: this.form });
		}
		return false;
	}
	dropdownScrolled() {
		if (this.schema.dropdownListApiKey && this.schema?.dropdownListApiKey?.lastPageScrolledTo) {
			this.jobSubmitV2Utils
				.loadDropdownListOptions({
					apiKey: this.schema.dropdownListApiKey.apiKey,
					params: {
						...this.schema.dropdownListApiKey.params,
						page: `${this.schema?.dropdownListApiKey?.lastPageScrolledTo}`,
					},
					storeResponseInLocalKey: this.schema.dropdownListApiKey.storeResponseInLocalKey,
					patchValueByDefault: this.schema.dropdownListApiKey.patchValueByDefault,
					key: this.schema.key,
					form: this.form,
				})
				.subscribe(data => {
					data.list.forEach((item: Option) => {
						if (this.schema.options?.findIndex(option => item._id === option._id) === -1) {
							this.schema.options?.push(item);
						}
					});
					if (this.schema.dropdownListApiKey) {
						this.schema.dropdownListApiKey = {
							...this.schema.dropdownListApiKey,
							lastPageScrolledTo: data.nextPage,
						};
					}
					this.schema = { ...this.schema };
				});
		}
	}
	dropdownCleared() {
		if (this.schema?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && this.schema.dropdownListApiKey && this.schema) {
			this.schema.dropdownListApiKey.lastPageScrolledTo = 1;
			this.jobSubmitV2Utils
				.loadDropdownListOptions({
					apiKey: this.schema.dropdownListApiKey.apiKey,
					params: {
						...this.schema.dropdownListApiKey.params,
						[this.schema.dropdownListApiKey.searchKey ?? 'name']: '',
						page: this.schema?.dropdownListApiKey?.lastPageScrolledTo,
					},
					storeResponseInLocalKey: this.schema.dropdownListApiKey.storeResponseInLocalKey,
					patchValueByDefault: this.schema.dropdownListApiKey.patchValueByDefault,
					key: this.schema.key,
					form: this.form,
				})
				.subscribe(data => {
					data.list.forEach((item: Option) => {
						if (this.schema.options?.findIndex(option => item._id === option._id) !== -1) {
							this.schema.options?.push(item);
						}
					});
					if (this.schema.dropdownListApiKey) {
						this.schema.dropdownListApiKey = {
							...this.schema.dropdownListApiKey,
							lastPageScrolledTo: data.nextPage || null,
						};
					}
					if (this.schema.actionChangedKey) {
						this.jobSubmitV2Utils?.actionCleared?.[this.schema.actionChangedKey]();
					}
				});
		}
	}
}
