import { Component, Input } from '@angular/core';
import { spinnerType } from '@shared/models/spinner.model';

@Component({
	selector: 'hyr-loader-spinner',
	templateUrl: './loader-spinner.component.html',
	styleUrls: ['./loader-spinner.component.scss'],
})
export class loaderSpinnerComponent {
	@Input() size: spinnerType = 'sm';
	constructor() {}
}
