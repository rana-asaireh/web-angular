import { Component } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-performance-results',
	templateUrl: './performance-results.component.html',
	styleUrls: ['./performance-results.component.scss'],
})
export class PerformanceResultsComponent {
	dropdownValues = DROPDOWN_VALUES;
}
