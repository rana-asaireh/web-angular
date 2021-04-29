import { Component, Input, OnInit } from '@angular/core';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';

@Component({
	selector: 'hyr-status-approvals-list',
	templateUrl: './status-approvals-list.component.html',
	styleUrls: ['./status-approvals-list.component.scss'],
})
export class StatusApprovalsListComponent implements OnInit {
	constructor() {}

	@Input() activeOffer!: HiringOfferModel;

	ngOnInit(): void {
		console.log(this.activeOffer);
	}
}
