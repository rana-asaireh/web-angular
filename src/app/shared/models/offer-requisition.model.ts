import { User } from './user.model';
export interface OfferRequisition {
	in_range_org_structure: boolean;
	in_range_final_approvers: FinalApprovers[];
	above_range_org_structure: boolean;
	above_range_final_approvers: FinalApprovers[];
	approvers_first: boolean;
}

export interface FinalApprovers {
	approvers: User[];
}
