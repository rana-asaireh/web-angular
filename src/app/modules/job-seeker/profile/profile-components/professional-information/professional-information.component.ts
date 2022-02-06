import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ProfessionalInformationModalComponent } from './professional-information-modal/professional-information-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SchemaGeneratorService } from '../../../complete-registration-form/services/schema-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-professional-information',
	templateUrl: './professional-information.component.html',
	styleUrls: ['./professional-information.component.scss'],
})
export class ProfessionalInformationComponent extends ProfileBaseComponent implements OnInit {
	schema = {
		sector_experience: { existed: false, type: 'dropdown' },
		functional_area: { existed: false, type: 'dropdown' },
		years_of_experience: { existed: false, type: 'number' },
		experience_level: { existed: false, type: 'dropdown' },
		highest_education: { existed: false, type: 'dropdown' },
		current_job_type: { existed: false, type: 'dropdown' },
		last_month_salary: { existed: false, type: 'money' },
		expected_monthly_salary: { existed: false, type: 'money' },
		preferred_currency: { existed: false, type: 'dropdown' },
		notice_period: { existed: false, type: 'text' },
	};

	currency = '';

	constructor(
		modalService: NgbModal,
		private websiteSettings: WebsiteSettingsService,
		public schemaGeneratorService: SchemaGeneratorService,
		public currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
	) {
		super(modalService, schemaGeneratorService, currentUserService, websiteSettingsService);
	}

	ngOnInit(): void {
		super.ngOnInit();
		this.websiteSettings.websiteSettingsObservable$.subscribe((result: WebsiteSettings) => {
			this.currency = result.default_currency;
		});
	}

	openModal(): void {
		super.openModal(ProfessionalInformationModalComponent, 'professional_information');
	}
}
