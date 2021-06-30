import { User } from './user.model';
export interface OfferRequisition {
	org_structure: boolean;
	final_approvers: FinalApprovers[];
	org_structure_approvers: FinalApprovers[];
	approvers_first: boolean;
}

export interface FinalApprovers {
	approvers: User[];
}
