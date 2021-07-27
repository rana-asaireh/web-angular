import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-locations',
	templateUrl: './locations.component.html',
	styleUrls: ['./locations.component.scss'],
})
export class LocationsComponent implements OnInit {
	locationsList: any[] = [{ _id: 'id123', title: 'Location 1' }];

	constructor() {}

	ngOnInit(): void {}

	submitSearch(event: any): void {
		console.log(event);
	}

	deleteLocation(): void {
		console.log('delete');
	}

	onEdit(): void {
		console.log('on edit');
	}
}
