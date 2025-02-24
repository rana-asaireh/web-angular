import { Injectable } from '@angular/core';
import { RegistrationFormService } from '@modules/job-seeker/registration-form/services/registration-form.service';
import { COMPOSITE } from '@shared/constants/general';
import { InternalDataHubFieldView } from '@shared/models/internal-data-hub.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class InternalDataHubFormFetcherService {
	internalDataHubFieldsView: InternalDataHubFieldView[] = [];

	constructor(
		private websiteSettingService: WebsiteSettingsService,
		private registrationFormService: RegistrationFormService,
	) {
		const { enable_internal_data_hub } = this.websiteSettingService.getWebsiteSettings();
		if (enable_internal_data_hub) {
			this.fetchAndPrepareInternalDatabaseFormView();
		}
	}

	fetchAndPrepareInternalDatabaseFormView(): void {
		this.registrationFormService.getInternalDataHubForm().subscribe(({ steps }) => {
			steps.forEach(({ sections }) => {
				sections.forEach(({ fields }) => {
					fields.forEach(
						({
							visible_to_internal_data_hub_view,
							type = '',
							key = '',
							label = '',
							children = [],
							config = {},
						}) => {
							if (!visible_to_internal_data_hub_view && type !== COMPOSITE) {
								return;
							}
							if (type === COMPOSITE) {
								children.forEach(field => {
									if (field.visible_to_internal_data_hub_view) {
										this.internalDataHubFieldsView.push({
											type: field.type,
											key: field.key,
											label: field.label,
											parentKey: key,
											translationsPrefix: config?.translationsPrefix,
										});
									}
								});
							} else {
								this.internalDataHubFieldsView.push({
									type,
									key,
									label,
									translationsPrefix: config?.translationsPrefix,
								});
							}
						},
					);
				});
			});
			console.log(this.internalDataHubFieldsView);
		});
	}
}
