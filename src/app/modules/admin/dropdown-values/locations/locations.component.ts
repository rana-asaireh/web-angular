import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LocationFormComponent } from './location-form/location-form.component';

@Component({
	selector: 'hyr-locations',
	templateUrl: './locations.component.html',
	styleUrls: ['./locations.component.scss'],
})
export class LocationsComponent implements OnInit {
	locationsList: any[] = [{ _id: 'id123', title: 'Location 1' }];

	constructor(private modalService: NgbModal) {}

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

	openAddNewLocationModal(): void {
		const modalReference = this.modalService.open(LocationFormComponent);
		modalReference.result.then(
			() => {},
			() => {},
		);
	}
}
