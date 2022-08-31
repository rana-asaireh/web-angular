import { Component, OnInit } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-current-statuses',
	templateUrl: './current-statuses.component.html',
	styleUrls: ['./current-statuses.component.scss'],
})
export class CurrentStatusesComponent implements OnInit {
	dropdownValues = DROPDOWN_VALUES;

	constructor() {}

	ngOnInit(): void {}
}
