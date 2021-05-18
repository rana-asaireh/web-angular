import { WithFullName } from '@shared/models/with-full-name.model';

export interface ApprovedByJobseeker {
	approved: number;
}

export interface OfferLetter {
	_id: string;
	name: string;
}

export interface SharedOffersModel {
	_id: string;
	approved_by_jobseeker: ApprovedByJobseeker;
	approved_by_approvers: number;
	current_approver: string;
	offer_letter: OfferLetter;
	created_by: WithFullName;
	offer_file: string;
	updatedAt: Date;
}
