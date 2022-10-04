import { Component, OnInit } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-performance-results',
	templateUrl: './performance-results.component.html',
	styleUrls: ['./performance-results.component.scss'],
})
export class PerformanceResultsComponent implements OnInit {
	dropdownValues = DROPDOWN_VALUES;

	constructor() {}

	ngOnInit(): void {}
}
