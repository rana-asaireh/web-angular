import { Component, Input, OnInit } from '@angular/core';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';

@Component({
	selector: 'hyr-shared-approve-offer-info',
	templateUrl: './shared-approve-offer-info.component.html',
	styleUrls: ['./shared-approve-offer-info.component.scss'],
})
export class SharedApproveOfferInfoComponent implements OnInit {
	@Input() offer!: HireOfferModel;
	@Input() currentStageName!: string;

	ngOnInit(): void {
		this.replaceOfferVariables();
	}

	replaceOfferVariables(): void {
		const approvers_reverse = this.offer.approvers.slice().reverse();
		for (const approver of approvers_reverse) {
			if (approver?.initial_pad_signature) {
				this.offer.offer_letter_content = replaceAllTemplateVariablesOccurrences(
					this.offer.offer_letter_content,
					'${Initial_Signature}',
					`<img width="120" src="${approver?.initial_pad_signature}" alt="initial signature"/>`,
				);
				break;
			}
		}
	}
}
