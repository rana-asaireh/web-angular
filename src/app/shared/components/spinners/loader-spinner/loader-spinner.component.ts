import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-loader-spinner',
	templateUrl: './loader-spinner.component.html',
	styleUrls: ['./loader-spinner.component.scss'],
})
export class loaderSpinnerComponent implements OnInit {
	@Input() size = 'sm';
	constructor() {}

	ngOnInit(): void {}
}
