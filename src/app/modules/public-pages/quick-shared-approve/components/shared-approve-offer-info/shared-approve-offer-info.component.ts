import { Component, Input, OnInit } from '@angular/core';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { Stage } from '@shared/models/stages.model';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';

@Component({
	selector: 'hyr-shared-approve-offer-info',
	templateUrl: './shared-approve-offer-info.component.html',
	styleUrls: ['./shared-approve-offer-info.component.scss'],
})
export class SharedApproveOfferInfoComponent implements OnInit {
	@Input() offer!: HireOfferModel;
	@Input() currentStageName!: string;
	@Input() offerStage?: Stage;
	ngOnInit(): void {
		this.replaceOfferVariables();
	}
	offer_letter_content(offer_letter_content: string): string {
		offer_letter_content = replaceAllTemplateVariablesOccurrences(
			offer_letter_content,
			'${Candidate_Joining_Date}',
			'',
		);
		offer_letter_content = replaceAllTemplateVariablesOccurrences(
			offer_letter_content,
			'${Long_Candidate_Joining_Date}',
			'',
		);
		offer_letter_content = replaceAllTemplateVariablesOccurrences(
			offer_letter_content,
			'${Candidate_Signature}',
			'',
		);
		offer_letter_content = replaceAllTemplateVariablesOccurrences(
			offer_letter_content,
			'${Final_Approver_Signature}',
			'',
		);
		offer_letter_content = replaceAllTemplateVariablesOccurrences(offer_letter_content, '${Initial_Signature}', '');
		offer_letter_content = replaceAllTemplateVariablesOccurrences(
			offer_letter_content,
			'${Approver[0-9]+_Signature}',
			'',
		);
		return offer_letter_content;
	}

	replaceInitialSignature(): void {
		if (!this.offerStage?.initial_signature) {
			return;
		}
		const approversReverse = this.offer.approvers.slice().reverse();
		for (const approver of approversReverse) {
			if (approver?.initial_pad_signature) {
				const image_tag = `<img width="120" src="${approver?.initial_pad_signature}" alt="initial signature"/>`;
				this.offer.offer_letter_content = replaceAllTemplateVariablesOccurrences(
					this.offer.offer_letter_content,
					'${Initial_Signature}',
					image_tag,
				);
				break;
			}
		}
	}
	replaceOfferVariables(): void {
		this.replaceInitialSignature();
		if (this.offer.offer_letter_content) {
			this.offer.offer_letter_content = this.offer_letter_content(this.offer.offer_letter_content);
		}
		if (this.offerStage?.with_routing_doc && this.offer.routing_doc_content) {
			this.offer.routing_doc_content = this.offer_letter_content(this.offer.routing_doc_content);
		}
	}
}
