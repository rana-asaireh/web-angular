import { PersonalInformationModalComponent } from './personal-information-modal/personal-information-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SchemaGeneratorService } from '../../../complete-registration-form/services/schema-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { PROFILE_FIELD_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-personal-information',
	templateUrl: './personal-information.component.html',
	styleUrls: ['./personal-information.component.scss'],
})
export class PersonalInformationComponent extends ProfileBaseComponent implements OnInit, OnChanges {
	schema: any = {
		nationality: { existed: false, type: 'dropdown' },
		marital_status: { existed: false, type: 'dropdown' },
		date_of_birth: { existed: false, type: 'age', label: 'age' },
		gender: { existed: false, type: 'dropdown' },
		residency_id: { existed: false, type: 'text' },
		visa_status: { existed: false, type: 'dropdown' },
		driving_license: { existed: false, type: 'boolean' },
		country_of_issue: { existed: false, type: PROFILE_FIELD_TYPES.MULTIPLE_DROPDOWN },
		languages: { existed: false, type: 'dropdown' },
		home_address: { existed: false, type: 'text' },
		// internal database fields
		employee_email: { existed: false, type: 'text', isInternalDatabaseField: true },
		middle_name: { existed: false, type: 'text', isInternalDatabaseField: true },
		second_nationality: { existed: false, type: 'dropdown', isInternalDatabaseField: true },
		home_number: { existed: false, type: 'text', isInternalDatabaseField: true },
		national_security_id: { existed: false, type: 'text', isInternalDatabaseField: true },
		joining_date: { existed: false, type: 'date', isInternalDatabaseField: true },
	};
	websiteSettings!: WebsiteSettings;

	constructor(
		modalService: NgbModal,
		public schemaGeneratorService: SchemaGeneratorService,
		public currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
	) {
		super(modalService, schemaGeneratorService, currentUserService, websiteSettingsService);
	}

	ngOnInit(): void {
		super.ngOnInit();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.fields) {
			[this.sectionExisted, this.schema] = this.checkSectionIfExisted(this.schema, this.fields);
			this.schema = { ...this.schema };
			this.translateFieldsValues();
		}
	}

	openModal(): void {
		super.openModal(PersonalInformationModalComponent, 'personal_information');
	}
}
