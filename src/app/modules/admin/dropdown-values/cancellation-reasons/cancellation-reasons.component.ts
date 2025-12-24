import { Component } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-cancellation-reasons',
	templateUrl: './cancellation-reasons.component.html',
	styleUrls: ['./cancellation-reasons.component.scss'],
})
export class CancellationReasonsComponent {
	DROPDOWN_VALUES = DROPDOWN_VALUES;
}
