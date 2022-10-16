import { Component, Input } from '@angular/core';
import { spinnerSize } from '@shared/models/spinners.model';

@Component({
	selector: 'hyr-primary-spinner',
	templateUrl: './primary-spinner.component.html',
	styleUrls: ['./primary-spinner.component.scss'],
})
export class PrimarySpinnerComponent {
	@Input() size: spinnerSize = 'spinner-sm';

	constructor() {}
}
