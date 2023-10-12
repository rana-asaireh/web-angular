import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-droplet-info-list',
	templateUrl: './droplet-info-list.component.html',
	styleUrls: ['./droplet-info-list.component.scss'],
})
export class DropletInfoListComponent implements OnInit {
	@Input() items = [
		{
			days: 27.9,
			paragraph: 'Average Time for Clearing Shortlisted candidates',
		},
		{
			days: 17,
			paragraph: 'Average Time for Clearing Interviews',
		},
		{
			days: 32,
			paragraph: 'Average Time to Offer',
		},
		{
			days: 45.7,
			paragraph: 'Average Time to Hire',
		},
	];
	constructor() {}

	ngOnInit(): void {}
}
