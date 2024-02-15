import { Component, Input, OnInit } from '@angular/core';
import { spinnerType } from '@shared/models/spinner.model';

@Component({
	selector: 'hyr-loader-spinner',
	templateUrl: './loader-spinner.component.html',
	styleUrls: ['./loader-spinner.component.scss'],
})
export class loaderSpinnerComponent implements OnInit {
	@Input() size: spinnerType = 'sm';
	constructor() {}

	ngOnInit(): void {}
}
