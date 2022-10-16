import { Component, Input } from '@angular/core';
import { spinnerType } from '@shared/models/spinners.model';

@Component({
	selector: 'hyr-btn-spinner',
	templateUrl: './btn-spinner.component.html',
	styleUrls: ['./btn-spinner.component.scss'],
})
export class BtnSpinnerComponent {
	@Input() type: spinnerType = 'spinner-sm';

	constructor() {}
}
