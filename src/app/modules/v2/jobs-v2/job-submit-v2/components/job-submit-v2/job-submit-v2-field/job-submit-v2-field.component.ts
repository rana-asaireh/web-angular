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

	constructor(private websiteSettingsService: WebsiteSettingsService) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	ngOnInit(): void {
		this.addOptionsToDropdownList();
	}

	addOptionsToDropdownList(): void {
		this.loadDropdownOptions({ schema: this.schema, keepOldValues: true });
	}

	dropdownSearched({ $event }: { $event: SearchEvent }) {
		this.initializeScroll();
		console.log($event);
		this.loadDropdownOptions({ schema: this.schema, keepOldValues: false, term: $event.data.term });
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
		this.loadDropdownOptions({ schema: this.schema, keepOldValues: true, updateScrolledPosition: true });
	}

	dropdownCleared($event: any) {
		this.initializeScroll();
		if (this.schema?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && this.schema.dropdownListApiKey && this.schema) {
			this.schema.dropdownListApiKey.lastPageScrolledTo = 1;
			this.loadDropdownOptions({ schema: this.schema, keepOldValues: false });
		} else {
			if (this.schema.actionChangedKey) {
				this.jobSubmitV2Utils?.actionCleared?.[this.schema.actionChangedKey]($event);
			}
		}
	}

	loadDropdownOptions({
		schema,
		keepOldValues,
		term,
		updateScrolledPosition,
	}: {
		schema: JobSubmitField;
		keepOldValues: boolean;
		term?: string;
		updateScrolledPosition?: boolean;
	}) {
		console.log(schema);
		if (schema.dropdownListApiKey && schema?.dropdownListApiKey?.lastPageScrolledTo) {
			this.jobSubmitV2Utils
				.loadDropdownListOptions({
					apiKey: schema.dropdownListApiKey.apiKey,
					params: {
						...schema.dropdownListApiKey.params,
						[schema.dropdownListApiKey.searchKey ?? 'name']: term ?? '',
						page: this.schema?.dropdownListApiKey?.lastPageScrolledTo,
					},
					storeResponseInLocalKey: schema.dropdownListApiKey.storeResponseInLocalKey,
					patchValueByDefault: schema.dropdownListApiKey.patchValueByDefault,
					key: this.schema.key,
					form: this.form,
				})
				.subscribe(data => {
					console.log(data.list);
					if (keepOldValues) {
						this.appendNonDuplicatedValuesToOptions({ list: data.list });
						console.log(this.schema.key, this.schema.options);
					} else {
						this.schema.options = data.list;
					}
					if (updateScrolledPosition) {
						this.updateScrolledTo({ pageNumber: data.nextPage });
					}
				});
			this.schema = { ...this.schema };
		}
	}

	appendNonDuplicatedValuesToOptions({ list }: { list: Option[] }) {
		list.forEach((item: Option) => {
			console.log(this.schema.key, this.schema.options);
			if (this.schema.options?.findIndex(option => item._id === option._id) === -1) {
				this.schema.options?.push(item);
			}
		});
		this.schema = { ...this.schema };
	}

	updateScrolledTo({ pageNumber }: { pageNumber: number }): void {
		if (this.schema.dropdownListApiKey && pageNumber) {
			this.schema.dropdownListApiKey = {
				...this.schema.dropdownListApiKey,
				lastPageScrolledTo: pageNumber,
			};
		}
	}

	initializeScroll(): void {
		if (this.schema.dropdownListApiKey) {
			this.schema.dropdownListApiKey.lastPageScrolledTo = 1;
		}
	}
}
