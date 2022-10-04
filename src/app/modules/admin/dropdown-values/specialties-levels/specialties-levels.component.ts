import { Component, OnInit } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-specialties-levels',
	templateUrl: './specialties-levels.component.html',
	styleUrls: ['./specialties-levels.component.scss'],
})
export class SpecialtiesLevelsComponent implements OnInit {
	dropdownValues = DROPDOWN_VALUES;
	constructor() {}

	ngOnInit(): void {}
}
