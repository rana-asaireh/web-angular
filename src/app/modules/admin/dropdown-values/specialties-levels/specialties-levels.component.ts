import { Component } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-specialties-levels',
	templateUrl: './specialties-levels.component.html',
	styleUrls: ['./specialties-levels.component.scss'],
})
export class SpecialtiesLevelsComponent {
	dropdownValues = DROPDOWN_VALUES;
}
