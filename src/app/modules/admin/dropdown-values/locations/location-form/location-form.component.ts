import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-location-form',
	templateUrl: './location-form.component.html',
	styleUrls: ['./location-form.component.scss'],
})
export class LocationFormComponent implements OnInit {
	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}
}
