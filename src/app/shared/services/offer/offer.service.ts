import { Injectable } from '@angular/core';
import { ShareOfferModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/offer-action-form/candidate-offer-letters-list/share-offer-modal/share-offer-modal.component';
import { Approver as HiringApprover, HiringOfferModel } from '@shared/models/hiring-offer.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';
import { Stage } from '@shared/models/stages.model';
import { Approver, SharedOffersModel } from '@shared/models/shared-offers.model';
import { WebsiteSettingsService } from '../website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class OfferService {
	reShareOfferTechnicalSettingEnabled = false;

	constructor(private modalService: NgbModal, private websiteSettings: WebsiteSettingsService) {
		this.reShareOfferTechnicalSettingEnabled = this.websiteSettings.getWebsiteSettings().rejected_offers_reshare_enabled;
	}

	openShareWithCandidateModal({
		approversList,
		approvers_updated,
		isApproversFirst,
		isApproversFirstFromActiveOffer,
		offerStageName,
		isReshareOfferWithCandidate = false,
		isSharedWithApprovers = false,
	}: {
		approversList: HiringApprover[] | Approver[];
		approvers_updated?: boolean;
		isApproversFirst: boolean;
		isApproversFirstFromActiveOffer: boolean;
		offerStageName: string;
		isReshareOfferWithCandidate?: boolean;
		isSharedWithApprovers?: boolean;
	}) {
		const modal = this.modalService.open(ShareOfferModalComponent);
		modal.componentInstance.approversList = approversList;
		modal.componentInstance.approversUpdated = approvers_updated;
		modal.componentInstance.isApproversFirst = isApproversFirst;
		modal.componentInstance.isApproversFirstFromActiveOffer = isApproversFirstFromActiveOffer;
		modal.componentInstance.stageName = offerStageName;
		modal.componentInstance.isReshareOfferWithCandidate = isReshareOfferWithCandidate;
		modal.componentInstance.isSharedWithApprovers = isSharedWithApprovers;
		return modal;
	}

	checkIfCanShareOfferToCandidate({
		currentStageClone,
		activeOffer,
	}: {
		currentStageClone?: Stage;
		activeOffer: HiringOfferModel | SharedOffersModel;
	}): boolean {
		const {
			approvers_first,
			approved_by_approvers,
			approved_by_jobseeker,
			onsite_invitation: onsiteInvitation,
		} = activeOffer;
		const jobseekerApprovalStatus = approved_by_jobseeker.approved;
		const isWaitingStatusFromJobseekerSide = jobseekerApprovalStatus === SHARED_ITEM_STATUS.WAITING;

		return (
			!currentStageClone?.skip_candidate_action &&
			isWaitingStatusFromJobseekerSide &&
			(!approvers_first || approved_by_approvers === SHARED_ITEM_STATUS.ACCEPTED) &&
			!onsiteInvitation
		);
	}

	checkIfCanReShareOfferToCandidate({ activeOffer }: { activeOffer: HiringOfferModel | SharedOffersModel }): boolean {
		const isOfferRejectedByCandidate = activeOffer.approved_by_jobseeker.approved === SHARED_ITEM_STATUS.REJECTED;
		const isOfferAcceptedByCandidate = activeOffer.approved_by_jobseeker.approved === SHARED_ITEM_STATUS.ACCEPTED;
		const todayDate = new Date();
		todayDate.setHours(0, 0, 0, 0);
		const isOfferExpired =
			!!activeOffer.expiry_date && new Date(activeOffer.expiry_date).getTime() < todayDate.getTime();
		return (
			this.reShareOfferTechnicalSettingEnabled &&
			(isOfferRejectedByCandidate || (isOfferExpired && !isOfferAcceptedByCandidate))
		);
	}
}
