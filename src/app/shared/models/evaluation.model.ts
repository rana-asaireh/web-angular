import { Admin } from './admin.model';
import { EvaluationFormGetModel } from './evaluation-forms.model';
import { User } from './user.model';

export interface Evaluation {
	_id: string;
	evaluation_form: EvaluationFormGetModel;
	score: number;
	by: User;
	on_behalf: Admin;
	submitted: boolean;
	created_at: Date;
	updated_at: Date;
	show_comment: boolean;
	version: number;
}
