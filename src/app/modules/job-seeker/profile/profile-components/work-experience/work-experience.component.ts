import { WorkExperienceModalComponent } from './work-experience-modal/work-experience-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, OnInit } from '@angular/core';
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
	schema = {
		work_experiences: {
			existed: false,
			type: 'work_experiences',
			fields: [
				{ name: 'company' },
				{ name: 'job' },
				{ name: 'sector' },
				{ name: 'country' },
				{ name: 'city' },
				{ name: 'start_date' },
				{ name: 'end_date' },
				{ name: 'currently_working' },
				{ name: 'roles_and_responsibilities' },
				{ name: 'default' },
			],
		},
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

	get currentFields(): any[] {
		return this.schema.work_experiences.fields;
	}

	openModal(): void {
		super.openModal(WorkExperienceModalComponent, 'work_experiences', this.currentFields);
	}

	addInternalDatabaseFields(): void {
		// internal database fields
		this.schema.work_experiences.fields.push({ name: 'project_field' });
		this.schema.work_experiences.fields.push({ name: 'project_sub_field' });
		this.schema.work_experiences.fields.push({ name: 'project_product' });
		this.schema.work_experiences.fields.push({ name: 'remark' });
	}
}
