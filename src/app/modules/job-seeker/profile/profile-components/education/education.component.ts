import { Component, Input, OnChanges } from '@angular/core';
import { Profile } from 'src/app/shared/models/profile.model';

@Component({
	selector: 'hyr-education',
	templateUrl: './education.component.html',
	styleUrls: ['./education.component.scss'],
})
export class EducationComponent implements OnChanges {
	@Input() fields: Profile | undefined;
	educationInformation: any[] = [];
	constructor() {}
	ngOnChanges(): void {
		if (this.fields && this.fields.education_information) {
			this.educationInformation = this.fields.education_information;
		}
	}
}
