import { Component } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-project-subfields',
	templateUrl: './project-subfields.component.html',
	styleUrls: ['./project-subfields.component.scss'],
})
export class ProjectSubfieldsComponent {
	dropdownValues = DROPDOWN_VALUES;
}
