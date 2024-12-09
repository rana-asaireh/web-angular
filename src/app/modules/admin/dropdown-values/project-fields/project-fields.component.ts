import { Component } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-project-fields',
	templateUrl: './project-fields.component.html',
	styleUrls: ['./project-fields.component.scss'],
})
export class ProjectFieldsComponent {
	dropdownValues = DROPDOWN_VALUES;
}
