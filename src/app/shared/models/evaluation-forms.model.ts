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

export interface Criterion {
	_id: string;
	display_name: string;
	weight: number;
	value?: number;
}

export interface Category {
	_id: string;
	name: string;
	criteria: Criterion[];
	weight: number;
	comment?: string;
}

export interface EvaluationMarkingCriterion {
	_id?: string;
	name: string;
	value: number;
}

export interface RecommendationOption {
	_id?: string;
	name: string;
	selected?: boolean;
}

export interface EvaluationFormGetModel {
	deleted: boolean;
	_id: string;
	name: string;
	categories: Category[];
	__v: number;
	createdAt: Date;
	updatedAt: Date;
	comment?: string;
	evaluation_marking_criteria: EvaluationMarkingCriterion[];
	recommendation_options: RecommendationOption[];
}

export interface EvaluationFormSubmitModel {
	name: string;
	comment: string;
	categories: Category[];
	evaluation_marking_criteria: EvaluationMarkingCriterion[];
	recommendation_options: RecommendationOption[];
}

export interface EvaluationSubmitModel {
	evaluation_form: EvaluationFormSubmitModel;
}
