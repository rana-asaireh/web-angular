import { PersonalInformationModalComponent } from './personal-information-modal/personal-information-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SchemaGeneratorService } from '../../../complete-registration-form/services/schema-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-personal-information',
	templateUrl: './personal-information.component.html',
	styleUrls: ['./personal-information.component.scss'],
})
export class PersonalInformationComponent extends ProfileBaseComponent implements OnInit {
	schema: any = {
		nationality: { existed: false, type: 'dropdown' },
		marital_status: { existed: false, type: 'dropdown' },
		date_of_birth: { existed: false, type: 'age', label: 'age' },
		gender: { existed: false, type: 'dropdown' },
		residency_id: { existed: false, type: 'text' },
		visa_status: { existed: false, type: 'dropdown' },
		driving_license: { existed: false, type: 'boolean' },
		languages: { existed: false, type: 'dropdown' },
	};

	constructor(
		modalService: NgbModal,
		public schemaGeneratorService: SchemaGeneratorService,
		public currentUserService: CurrentUserService,
		private websiteSettings: WebsiteSettingsService,
	) {
		super(modalService, schemaGeneratorService, currentUserService);
	}

	ngOnInit(): void {
		super.ngOnInit();
		this.websiteSettings.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			if (settings.internal_database) {
				this.addInternalDatabaseFields();
			}
		});
	}

	openModal(): void {
		super.openModal(PersonalInformationModalComponent, 'personal_information');
	}

	addInternalDatabaseFields(): void {
		this.schema = {
			...this.schema,
			// internal database fields
			second_email: { existed: false, type: 'text' },
			middle_name: { existed: false, type: 'text' },
			home_address: { existed: false, type: 'text' },
			second_nationality: { existed: false, type: 'dropdown' },
			home_number: { existed: false, type: 'text' },
			national_security_id: { existed: false, type: 'text' },
			joining_date: { existed: false, type: 'date' },
		};
	}
}
