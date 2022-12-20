import { WorkExperienceModalComponent } from './work-experience-modal/work-experience-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SchemaGeneratorService } from '../../../complete-registration-form/services/schema-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-work-experience',
	templateUrl: './work-experience.component.html',
	styleUrls: ['./work-experience.component.scss'],
})
export class WorkExperienceComponent extends ProfileBaseComponent implements OnInit {
	@Input() extendedFields: any;
	schema = {
		work_experiences: {
			existed: false,
			type: 'work_experiences',
			fields: [
				{ name: 'company', validations: { exists: true } },
				{ name: 'job', validations: { exists: true } },
				{ name: 'sector', validations: { exists: true } },
				{ name: 'country', validations: { exists: true } },
				{ name: 'city', validations: { exists: true } },
				{ name: 'start_date' },
				{ name: 'end_date' },
				{ name: 'currently_working' },
				{ name: 'roles_and_responsibilities' },
				{ name: 'default' },
				// internal database fields
				{ name: 'project_field' },
				{ name: 'project_sub_field' },
				{ name: 'project_product' },
				{ name: 'remark' },
			],
		},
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
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.websiteSettings = settings;
		});
	}

	get currentFields(): any[] {
		return this.schema.work_experiences.fields;
	}

	openModal(): void {
		super.openModal(WorkExperienceModalComponent, 'work_experiences', this.currentFields, this.extendedFields);
	}
}
