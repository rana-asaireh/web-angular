import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ProfessionalInformationModalComponent } from './professional-information-modal/professional-information-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SchemaGeneratorService } from '../../../complete-registration-form/services/schema-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { PROFILE_FIELD_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-professional-information',
	templateUrl: './professional-information.component.html',
	styleUrls: ['./professional-information.component.scss'],
})
export class ProfessionalInformationComponent extends ProfileBaseComponent implements OnInit, OnChanges {
	PROFILE_FIELD_TYPES = PROFILE_FIELD_TYPES;
	schema = {};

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
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.fields) {
			[this.sectionExisted, this.schema] = this.checkSectionIfExisted(this.schema, this.fields);
			this.schema = { ...this.schema };
			this.translateFieldsValues();
		}
	}

	ngOnInit(): void {
		this.generateSchema();
		super.ngOnInit();
		this.websiteSettings.websiteSettingsObservable$.subscribe((result: WebsiteSettings) => {
			this.currency = result.default_currency;
		});
	}

	openModal(): void {
		super.openModal(ProfessionalInformationModalComponent, 'professional_information');
	}

	generateSchema(): void {
		this.schema = {
			sector_experience: { existed: false, type: PROFILE_FIELD_TYPES.DROPDOWN },
			functional_area: { existed: false, type: PROFILE_FIELD_TYPES.DROPDOWN },
			years_of_experience: { existed: false, type: PROFILE_FIELD_TYPES.NUMBER },
			experience_level: { existed: false, type: PROFILE_FIELD_TYPES.DROPDOWN },
			highest_education: { existed: false, type: PROFILE_FIELD_TYPES.DROPDOWN },
			current_job_type: { existed: false, type: PROFILE_FIELD_TYPES.DROPDOWN },
			preferred_currency: { existed: false, type: PROFILE_FIELD_TYPES.DROPDOWN },
			last_month_salary: { existed: false, type: PROFILE_FIELD_TYPES.MONEY },
			expected_monthly_salary: { existed: false, type: PROFILE_FIELD_TYPES.MONEY },
			notice_period: { existed: false, type: PROFILE_FIELD_TYPES.DROPDOWN },
			job_by_title: { existed: false, type: PROFILE_FIELD_TYPES.TEXT },
			...((this.currentUserService.isSuperAdmin() || this.currentUserService.isRecruiter()) && {
				expected_monthly_salary_percentage_range: { existed: false, type: PROFILE_FIELD_TYPES.DROPDOWN },
			}),
		};
	}
}
