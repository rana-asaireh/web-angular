export interface EvaluationForms {
	docs: EvaluationForm[];
	totalDocs: number;
	limit: number;
}
export interface EvaluationForm {
	_id: string;
	name: string;
	deleted?: boolean;
}
