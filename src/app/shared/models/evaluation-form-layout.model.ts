import { PaginatedResponse } from './paginated.model';

export interface EvaluationFormLayout {
	name: string;
	content: string;
	active: boolean;
	variables: string[];
}

export interface EvaluationFormLayoutGetModel extends EvaluationFormLayout {
	_id: string;
	deleted: boolean;
	createdAt: Date;
	updatedAt: Date;
	__v: number;
}

export interface EvaluationFormLayoutList extends PaginatedResponse {
	docs: EvaluationFormLayoutGetModel[];
}
