import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-analytics-details-modal',
	templateUrl: './analytics-details-modal.component.html',
	styleUrls: ['./analytics-details-modal.component.scss'],
})
export class AnalyticsDetailsModalComponent implements OnInit {
	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {}
}
