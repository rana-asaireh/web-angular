import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-box-info',
	templateUrl: './boxes-info.component.html',
	styleUrls: ['./boxes-info.component.scss'],
})
export class BoxesInfoComponent implements OnInit {
	@Input() list: any[] = [];

	constructor() {}

	ngOnInit(): void {}
}
