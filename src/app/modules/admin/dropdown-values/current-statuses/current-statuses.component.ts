import { Component } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-current-statuses',
	templateUrl: './current-statuses.component.html',
	styleUrls: ['./current-statuses.component.scss'],
})
export class CurrentStatusesComponent {
	dropdownValues = DROPDOWN_VALUES;
}
