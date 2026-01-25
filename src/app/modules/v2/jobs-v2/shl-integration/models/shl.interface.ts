export interface ShlIntegrationItemResponse {
	_id?: string;
	assessment_name: string;
	assessment_link: string;
	receipt_id?: string;
	scores?: ShlIntegrationItemScore[];
	report?: string;
	completed?: boolean;
}

export interface ShlIntegrationItemScore {
	scaletag: string[];
	value: string[];
	scoretype: string[];
}
