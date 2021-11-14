import { WorkExperienceModalComponent } from './work-experience-modal/work-experience-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-work-experience',
	templateUrl: './work-experience.component.html',
	styleUrls: ['./work-experience.component.scss'],
})
export class WorkExperienceComponent extends ProfileBaseComponent {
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
				// TODO: add only if internal database is enabled
				{ name: 'project_sub_field' },
				{ name: 'project_product' },
				{ name: 'remark' },
			],
		},
	};

	get currentFields(): any[] {
		return this.schema.work_experiences.fields;
	}

	openModal(): void {
		super.openModal(WorkExperienceModalComponent, 'work_experiences', this.currentFields);
	}
}
