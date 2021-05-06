export interface OfferRequisition {
	org_structure: boolean;
	final_approvers: FinalApprovers[];
}

export interface FinalApprovers {
	approvers: string[];
}
