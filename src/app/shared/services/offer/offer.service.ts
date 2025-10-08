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
		offer,
	}: {
		approversList: HiringApprover[] | Approver[];
		approvers_updated?: boolean;
		isApproversFirst: boolean;
		isApproversFirstFromActiveOffer: boolean;
		offerStageName: string;
		offer: HiringOfferModel | SharedOffersModel;
	}) {
		const modal = this.modalService.open(ShareOfferModalComponent);
		modal.componentInstance.approversList = approversList;
		modal.componentInstance.approversUpdated = approvers_updated;
		modal.componentInstance.isApproversFirst = isApproversFirst;
		modal.componentInstance.isApproversFirstFromActiveOffer = isApproversFirstFromActiveOffer;
		modal.componentInstance.stageName = offerStageName;
		modal.componentInstance.isRejectedOffer = offer.approved_by_jobseeker.approved === SHARED_ITEM_STATUS.REJECTED;
		return modal;
	}

	checkIfCanShareOfferToCandidate({
		currentStageClone,
		activeOffer,
		isReShareOfferTechnicalSettingEnabled = false,
	}: {
		currentStageClone?: Stage;
		activeOffer: HiringOfferModel | SharedOffersModel;
		isReShareOfferTechnicalSettingEnabled?: boolean;
	}): boolean {
		const { approvers_first, approved_by_approvers, approved_by_jobseeker } = activeOffer;
		const jobseekerApprovalStatus = approved_by_jobseeker.approved;
		const isWaitingOrRejectedStatusFromJobseekerSite =
			jobseekerApprovalStatus === SHARED_ITEM_STATUS.WAITING ||
			(isReShareOfferTechnicalSettingEnabled && jobseekerApprovalStatus === SHARED_ITEM_STATUS.REJECTED);

		return (
			!currentStageClone?.skip_candidate_action &&
			isWaitingOrRejectedStatusFromJobseekerSite &&
			(!approvers_first || approved_by_approvers === SHARED_ITEM_STATUS.ACCEPTED)
		);
	}

	getShareWithCandidateLabel({ activeOffer }: { activeOffer: HiringOfferModel | SharedOffersModel }): string {
		return activeOffer.approved_by_jobseeker.approved
			? 'talent_acquisition.share_with_candidate'
			: 'talent_acquisition.re_share_with_candidate';
	}
}
