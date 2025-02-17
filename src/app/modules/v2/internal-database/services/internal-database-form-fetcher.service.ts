import { Injectable } from '@angular/core';
import { RegistrationFormService } from '@modules/job-seeker/registration-form/services/registration-form.service';
import { COMPOSITE } from '@shared/constants/general';
import { internalDatabaseFieldView } from '@shared/models/internal-database.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class InternalDatabaseFormFetcherService {
	internalDatabaseFieldsView: internalDatabaseFieldView[] = [];

	constructor(
		private websiteSettingService: WebsiteSettingsService,
		private registrationFormService: RegistrationFormService,
	) {
		const { internal_database, internal_database_form_v2 } = this.websiteSettingService.getWebsiteSettings();
		if (internal_database && internal_database_form_v2) {
			this.fetchAndPrepareInternalDatabaseFormView();
		}
	}

	fetchAndPrepareInternalDatabaseFormView(): void {
		this.registrationFormService.getInternalDatabaseForm().subscribe(registrationForm => {
			registrationForm.steps.forEach(step => {
				step.sections.forEach(section => {
					section.fields
						.filter(({ visible_to_internal_database_view = false }) => visible_to_internal_database_view)
						.forEach(({ type = '', key = '', label = '', children = [] }) => {
							if (type === COMPOSITE) {
								children
									.filter(
										({ visible_to_internal_database_view }) => visible_to_internal_database_view,
									)
									.forEach(field => {
										this.internalDatabaseFieldsView.push({
											type: field.type,
											key: field.key,
											label: field.label,
											parentKey: key,
										});
									});
							} else {
								this.internalDatabaseFieldsView.push({ type, key, label });
							}
						});
				});
			});
		});
	}
}
