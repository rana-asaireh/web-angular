import { FormGroup } from '@angular/forms';
import { EducationModalComponent } from './education-modal/education-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-education',
	templateUrl: './education.component.html',
	styleUrls: ['./education.component.scss'],
})
export class EducationComponent extends ProfileBaseComponent {
	@Input() extendedFields: any;
	formGroup = new FormGroup({});
	schema = {
		education_information: {
			existed: false,
			type: 'education',
			fields: [
				{ name: 'country' },
				{ name: 'city' },
				{ name: 'university_or_school' },
				{ name: 'field_of_study' },
				{ name: 'educational_qualification' },
				{ name: 'grading_system' },
				{ name: 'grade' },
				{ name: 'start_date' },
				{ name: 'end_date' },
				{ name: 'currently_studying' },
			],
		},
	};

	get currentFields(): any[] {
		return this.schema.education_information.fields;
	}

	openModal(): void {
		console.log(this.extendedFields);
		super.openModal(EducationModalComponent, 'education_information', this.currentFields, this.extendedFields);
	}
}
