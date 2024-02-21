import { EvaluationFormGetModel } from './evaluation-forms.model';
import { User } from './user.model';

export interface Evaluation {
	_id: string;
	evaluation_form: EvaluationFormGetModel;
	score: number;
	by: User;
	submitted: boolean;
	created_at: Date;
	updated_at: Date;
	show_comment: boolean;
	version: number;
}

export interface EvaluationsHistory {
	docs: Evaluation[];
}
