import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-latest-activities',
	templateUrl: './latest-activities.component.html',
	styleUrls: ['./latest-activities.component.scss'],
})
export class LatestActivitiesComponent implements OnInit {
	@Input() data!: any;
	@Input() currentLang!: any;
	constructor() {}

	ngOnInit(): void {}
}
