import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JobSubmitField, ShowWhen } from '@shared/models/job-submit.model';
import { Observable } from 'rxjs';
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
	@Input() jobSubmitV2Utils!: {
		loadDropdownListOptions: ({
			apiKey,
			params,
			input,
		}: {
			apiKey: string;
			params?: { [key: string]: string };
			input: JobSubmitField;
		}) => Observable<any>;
	};
	websiteSettings!: WebsiteSettings;
	constructor(private websiteSettingsService: WebsiteSettingsService) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	ngOnInit(): void {
		this.addOptionsToDropdownList();
	}

	addOptionsToDropdownList(): void {
		if (this.schema?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && this.schema.dropdownListApiKey && this.schema) {
			this.jobSubmitV2Utils
				.loadDropdownListOptions({
					apiKey: this.schema.dropdownListApiKey.apikey,
					params: this.schema.dropdownListApiKey.params,
					input: this.schema,
				})
				.subscribe(data => {
					this.schema.options = data;
					this.schema = { ...this.schema };
				});
		}
	}
	checkIfFieldIsShown(): boolean {
		const showWhenObject = this.schema.showWhen;

		if (
			!showWhenObject ||
			(showWhenObject && this.checkSpecificFieldValueCase({ showWhenObject })) ||
			this.checkAnyFieldValueCase({ showWhenObject }) ||
			this.checkSettingsValueCase({ showWhenObject })
		) {
			return true;
		}
		return false;
	}

	checkSpecificFieldValueCase({ showWhenObject }: { showWhenObject: ShowWhen }): boolean {
		return !!(
			showWhenObject?.dependOn === 'specificFieldValue' &&
			showWhenObject.affectingFieldKeyIs &&
			showWhenObject.affectingFieldValueInclude?.includes(
				`${this.form.value?.[showWhenObject.affectingFieldKeyIs]}`,
			)
		);
	}

	checkAnyFieldValueCase({ showWhenObject }: { showWhenObject: ShowWhen }): boolean {
		return !!(
			showWhenObject?.dependOn === 'anyFieldValue' &&
			showWhenObject.affectingFieldKeyIs &&
			this.form.value?.[showWhenObject.affectingFieldKeyIs]
		);
	}
	checkSettingsValueCase({ showWhenObject }: { showWhenObject: ShowWhen }): boolean {
		return !!(
			showWhenObject?.dependOn === 'settings' &&
			showWhenObject.affectingFieldKeyIs &&
			showWhenObject.affectingSettingsValueIs === this.websiteSettings?.[showWhenObject.affectingFieldKeyIs]
		);
	}
}
