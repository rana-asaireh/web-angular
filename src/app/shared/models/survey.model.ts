export interface Surveys {
	docs: Survey[];
	totalDocs: number;
	limit: number;
}
export interface Survey {
	_id: string;
	name: string;
	deleted?: boolean;
}

export interface Criterion {
	_id: string;
	display_name: string;
	weight: number;
	type: string;
	value?: number;
	question_number?: number;
}

export interface Category {
	_id: string;
	name: string;
	criteria: Criterion[];
	weight: number;
	comment?: string;
	number_of_free_questions: number;
}

export interface SurveyMarkingCriterion {
	_id?: string;
	name: string;
	value: number;
}

export interface RecommendationOption {
	_id?: string;
	name: string;
	selected?: boolean;
}

export interface InterviewerInformation {
	name: string;
	date: string;
	role: string;
}

export interface SurveyGetModel {
	deleted: boolean;
	_id: string;
	name: string;
	categories: Category[];
	__v: number;
	createdAt: Date;
	updatedAt: Date;
	comment?: string;
	evaluation_marking_criteria: SurveyMarkingCriterion[];
	recommendation_options: RecommendationOption[];
	interviewer_information: InterviewerInformation;
}

export interface SurveySubmitModel {
	name: string;
	comment: string;
	categories: Category[];
	evaluation_marking_criteria: SurveyMarkingCriterion[];
	recommendation_options: RecommendationOption[];
	interviewer_information: InterviewerInformation;
}

export interface Survey {
	evaluation_form: SurveySubmitModel;
}
