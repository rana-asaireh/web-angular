import { Component, Input, OnInit } from '@angular/core';
import { Profile } from '@shared/models/profile.model';
import { RegistrationFormExtendedFields, RegistrationFormStep, Schema } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ProfileSchemaService } from '@v2/profile-v2/schemas/profile-schema.service';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';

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
	allFieldsArray: DynamicInput[] = [];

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

			const { processedSteps } = this.profileService.processFormSteps(steps, this.fields);
			this.customSections = [].concat.apply([], processedSteps as any);
		});
	}

	getProfileSchema(): void {
		this.schema = this.profileSchemaService.getProfileSchema({
			isHiringProcessProfile: true,
			profileData: this.fields,
			extendedFields: this.extendedFields,
			pipeUtils: this.schemaUtils.pipe,
		});
	}

	getExtendedFields({ registrationFormSteps }: { registrationFormSteps: RegistrationFormStep[] }): void {
		this.extendedFields = this.profileService.getRegistrationExtendedFields({ registrationFormSteps });
	}
}
