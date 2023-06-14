import { Component, Input, OnInit } from '@angular/core';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { replaceAllVariablesOccurrences } from '@shared/utilities/string';

@Component({
	selector: 'hyr-shared-approve-offer-info',
	templateUrl: './shared-approve-offer-info.component.html',
	styleUrls: ['./shared-approve-offer-info.component.scss'],
})
export class SharedApproveOfferInfoComponent implements OnInit {
	@Input() offer!: HireOfferModel;
	@Input() currentStageName!: string;

	ngOnInit(): void {
		for (const approver of this.offer.approvers.slice().reverse()) {
			if (approver?.initial_pad_signature) {
				this.offer.offer_letter_content = replaceAllVariablesOccurrences(
					this.offer.offer_letter_content,
					'${Initial_Signature}',
					`<img width="120" src="${approver?.initial_pad_signature}" alt="signature"/>`,
				);
				break;
			}
		}
	}
}
