import { Component, OnInit } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-specialties-types',
	templateUrl: './specialties-types.component.html',
	styleUrls: ['./specialties-types.component.scss'],
})
export class SpecialtiesTypesComponent implements OnInit {
	dropdownValues = DROPDOWN_VALUES;
	constructor() {}

	ngOnInit(): void {}
}
