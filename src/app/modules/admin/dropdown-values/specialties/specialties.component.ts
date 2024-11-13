import { Component } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-specialties',
	templateUrl: './specialties.component.html',
	styleUrls: ['./specialties.component.scss'],
})
export class SpecialtiesComponent {
	dropdownValues = DROPDOWN_VALUES;
}
