import { Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-status-approvals-list',
	templateUrl: './status-approvals-list.component.html',
	styleUrls: ['./status-approvals-list.component.scss'],
})
export class StatusApprovalsListComponent {
	document = document;

	constructor(public translateService: TranslateService) {}
	@Input() activeOffer!: HiringOfferModel;

	formatAdminsStr(admins: any): string {
		const approversNames = [];
		const fullNamePipe = new FullNamePipe();
		for (const admin of admins) {
			const adminSt = fullNamePipe.transform(admin);
			approversNames.push(adminSt);
		}
		return approversNames.join(', ');
	}
}
