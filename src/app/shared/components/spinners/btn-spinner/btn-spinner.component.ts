import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-btn-spinner',
	templateUrl: './btn-spinner.component.html',
	styleUrls: ['./btn-spinner.component.scss'],
})
export class BtnSpinnerComponent implements OnInit {
	@Input() spinnerCentering = false;
	constructor() {}

	ngOnInit(): void {}
}
