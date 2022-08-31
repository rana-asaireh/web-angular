import { Component, OnInit } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-project-subfields',
	templateUrl: './project-subfields.component.html',
	styleUrls: ['./project-subfields.component.scss'],
})
export class ProjectSubfieldsComponent implements OnInit {
	dropdownValues = DROPDOWN_VALUES;

	constructor() {}

	ngOnInit(): void {}
}
