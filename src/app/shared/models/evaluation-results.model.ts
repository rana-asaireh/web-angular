import { EvaluationFormGetModel } from './evaluation-forms.model';

export interface EvaluationResult {
	_id: string;
	evaluation_form: EvaluationFormGetModel;
	score: number;
	by: any;
	submitted: boolean;
	created_at: Date;
	updated_at: Date;
}
