import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';

@Component({
	selector: 'hyr-status-approvals-list',
	templateUrl: './status-approvals-list.component.html',
	styleUrls: ['./status-approvals-list.component.scss'],
})
export class StatusApprovalsListComponent implements OnInit {
	documentObj = document;

	constructor(public translateService: TranslateService) {}

	@Input() activeOffer!: HiringOfferModel;

	ngOnInit(): void {}
}
