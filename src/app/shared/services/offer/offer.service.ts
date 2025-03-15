import { Injectable } from '@angular/core';
import { ShareOfferModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/offer-action-form/candidate-offer-letters-list/share-offer-modal/share-offer-modal.component';
import { Approver as HiringApprover, HiringOfferModel } from '@shared/models/hiring-offer.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';
import { Stage } from '@shared/models/stages.model';
import { Approver, SharedOffersModel } from '@shared/models/shared-offers.model';
@Injectable({
	providedIn: 'root',
})
export class OfferService {
	constructor(private modalService: NgbModal) {}

	openShareWithCandidateModal({
		approversList,
		approvers_updated,
		isApproversFirst,
		isApproversFirstFromActiveOffer,
		offerStageName,
	}: {
		approversList: HiringApprover[] | Approver[];
		approvers_updated?: boolean;
		isApproversFirst: boolean;
		isApproversFirstFromActiveOffer: boolean;
		offerStageName: string;
	}) {
		const modal = this.modalService.open(ShareOfferModalComponent);
		modal.componentInstance.approversList = approversList;
		modal.componentInstance.approversUpdated = approvers_updated;
		modal.componentInstance.isApproversFirst = isApproversFirst;
		modal.componentInstance.isApproversFirstFromActiveOffer = isApproversFirstFromActiveOffer;
		modal.componentInstance.stageName = offerStageName;
		return modal;
	}

	checkIfCanShareOfferToCandidate({
		currentStageClone,
		activeOffer,
	}: {
		currentStageClone?: Stage;
		activeOffer: HiringOfferModel | SharedOffersModel;
	}): boolean {
		return (
			!currentStageClone?.skip_candidate_action &&
			((!activeOffer.approvers_first &&
				activeOffer.approved_by_jobseeker.approved === SHARED_ITEM_STATUS.WAITING &&
				activeOffer.approved_by_approvers !== 0) ||
				(activeOffer.approvers_first &&
					activeOffer.shared_with_approvers === true &&
					activeOffer.approved_by_approvers === 1 &&
					activeOffer.approved_by_jobseeker.approved === SHARED_ITEM_STATUS.WAITING))
		);
	}
}
