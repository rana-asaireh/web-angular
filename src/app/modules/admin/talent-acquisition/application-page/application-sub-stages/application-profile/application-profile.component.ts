import { Component, Input, OnInit } from '@angular/core';
import { Profile } from '@shared/models/profile.model';
import { RegistrationFormExtendedFields, RegistrationFormStep, Schema } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ProfileSchemaService } from '@v2/profile-v2/schemas/profile-schema.service';
import { ProfileService } from '@v2/profile-v2/services/profile.service';

@Component({
	selector: 'hyr-application-profile',
	templateUrl: './application-profile.component.html',
	styleUrls: ['./application-profile.component.scss'],
})
export class ApplicationProfileComponent implements OnInit {
	@Input() fields!: Profile;
	websiteSettings!: WebsiteSettings;
	schema: Schema[] = [];
	schemaUtils = this.profileService.getProfileSchemaUtils();
	extendedFields: RegistrationFormExtendedFields = {};
	customSections: Schema[] = [];

	constructor(
		public currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private profileService: ProfileService,
		private profileSchemaService: ProfileSchemaService,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.getRegistrationFormDetails({ registrationFormId: this.fields?.registration_form?._id });
	}

	actionLookup($event: { actionKey?: string; fileKey?: string }): void {
		this.schemaUtils?.actions?.[$event?.actionKey ?? '']?.($event?.fileKey);
	}

	getRegistrationFormDetails({ registrationFormId }: { registrationFormId: string | undefined }): void {
		if (!registrationFormId) {
			this.getExtendedFields({ registrationFormSteps: [] });
			this.getProfileSchema();
			return;
		}
		this.profileService.getProfileSchema(registrationFormId).subscribe(({ steps }) => {
			this.getExtendedFields({ registrationFormSteps: steps });
			this.getProfileSchema();

			const { customSteps } = this.profileService.processFormSteps({
				steps,
				profile: this.fields,
			});
			this.customSections = [].concat.apply([], customSteps as any);
		});
	}

	getProfileSchema(): void {
		const isInternalCandidateWithHideSalaryField =
			!!this.fields?.is_internal && this.websiteSettings?.hide_expected_monthly_salary_for_internal_candidates;
		this.schema = this.profileSchemaService.getProfileSchema({
			isHiringProcessProfile: true,
			profileData: this.fields,
			extendedFields: this.extendedFields,
			pipeUtils: this.schemaUtils.pipe,
			isInternalCandidateWithHideSalaryField,
		});
	}

	getExtendedFields({ registrationFormSteps }: { registrationFormSteps: RegistrationFormStep[] }): void {
		this.extendedFields = this.profileService.getRegistrationExtendedFields({ registrationFormSteps });
	}
}
