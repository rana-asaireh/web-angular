import { WithFullName } from './with-full-name.model';
import { RoutingDoc } from '@shared/models/routing-doc';
import { Admin } from './admin.model';
import { LocationGetModel } from './locations.model';

export interface ApprovedByJobseeker {
	approved: number;
	reason?: string;
	action_at: Date;
}

export interface CreatedBy {
	first_name: string;
	middle_name: string;
	last_name: string;
	full_name?: string;
	at?: string;
	delegatee?: Admin;
}

export interface Approver {
	approved: number;
	_id: string;
	approver: Admin;
	reason?: string;
	shared_at: Date;
	order: number;
	initial_pad_signature?: string;
	auto_approve: boolean;
	action_by: string;
	action_at: Date;
	delegatee?: Admin;
}

export interface ApproversData extends WithFullName {
	_id: string;
	first_name: string;
	middle_name: string;
	last_name: string;
	approved?: number;
	reason?: string;
	shared_at: Date;
	order: number;
	approver: Admin;
	action_by?: Admin;
	delegatee?: Admin;
	action_at?: Date;
}

// when there is more than one Approver
export interface Approvers extends Omit<Approver, 'approver'> {
	approver: Admin[];
}
export interface OfferLetter {
	_id: string;
	name: string;
}
interface JobSeeker {
	_id: string;
	first_name: string;
	middle_name?: string;
	last_name: string;
}

export interface HiringOfferModel {
	_id: string;
	approved_by_jobseeker: ApprovedByJobseeker;
	approved_by_approvers: number;
	approvers_first: boolean;
	active_offer: boolean;
	offer_letter: OfferLetter;
	routing_doc: RoutingDoc;
	offer_letter_content: string;
	routing_doc_content: string;
	created_by: CreatedBy;
	approvers: Approver[];
	salary_to_be_offered: number;
	onsite_invitation?: OnsiteInvitationModel;
	created_at: Date;
	shared_with_approvers: boolean;
	shared_with_candidate: boolean;
	job_seeker: JobSeeker;
	offer_file?: string;
	routing_doc_file?: string;
	approvers_updated?: boolean;
	stage?: string;
	expired: boolean;
	expiry_date?: Date;
}
export interface HireOfferModel extends Omit<HiringOfferModel, 'approvers'> {
	approvers: Approvers[];
}

export interface OnsiteInvitationModel {
	status: number;
	date: Date;
	timezone: string;
	reason?: string;
	location: LocationGetModel;
}
export interface inviteCandidateForOnsiteSignaturePayload {
	job_offer_id: string;
	date: string;
	time_zone: string;
	location: string;
}
