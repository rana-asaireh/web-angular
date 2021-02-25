import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-work-experience',
	templateUrl: './work-experience.component.html',
	styleUrls: ['./work-experience.component.scss'],
})
export class WorkExperienceComponent extends ProfileBaseComponent {
	schema = {
		work_experiences: { existed: false, type: 'work_experiences' },
	};
}
