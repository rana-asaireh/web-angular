import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-latest-activities',
	templateUrl: './latest-activities.component.html',
	styleUrls: ['./latest-activities.component.scss'],
})
export class LatestActivitiesComponent implements OnInit {
	@Input() item!: any;
	@Input() currentLang!: any;
	showProcessLog = false;
	constructor() {}

	ngOnInit(): void {}
}
