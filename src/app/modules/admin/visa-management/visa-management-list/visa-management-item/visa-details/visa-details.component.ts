import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { VisaManagementItemGetModel } from '@shared/models/visa-management.model';

@Component({
	selector: 'hyr-visa-details',
	templateUrl: './visa-details.component.html',
	styleUrls: ['./visa-details.component.scss'],
})
export class VisaDetailsComponent implements OnInit {
	@Input() visa!: VisaManagementItemGetModel;

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}
}
