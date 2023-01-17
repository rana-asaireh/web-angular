import { PaginatedResponse } from '@shared/models/paginated.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

export interface JobQuestionsGroup {
	deleted: boolean;
	_id: string;
	name: string;
	questions: DynamicInput[];
	created_at: Date;
	updated_at: Date;
	__v: number;
}

export interface JobQuestions extends PaginatedResponse {
	docs: JobQuestionsGroup[];
}

export interface JobQuestionsFilterResult {
	id: string;
	name?: string;
	filters: JobQuestionsFilter[];
}
export interface JobQuestionsFilter {
	label?: string;
	answer: string[];
}
