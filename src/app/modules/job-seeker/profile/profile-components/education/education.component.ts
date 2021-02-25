import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-education',
	templateUrl: './education.component.html',
	styleUrls: ['./education.component.scss'],
})
export class EducationComponent extends ProfileBaseComponent {
	schema = {
		education_information: { existed: false, type: 'education' },
	};
}
