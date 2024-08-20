import { Applicant } from './applicant';
import { CreatedBy } from './hiring-offer.model';
import { User } from './user.model';

export interface Surveys {
	docs: Survey[];
	totalDocs: number;
	limit: number;
}

export interface SurveyPayload {
	name?: string;
	comment?: string;
	categories?: Category[];
	survey_marking_criteria?: SurveyMarkingCriterion[];
	recommendation_options?: RecommendationOption[];
	msg?: string;
}
export interface Survey {
	_id: string;
	name: string;
	deleted?: boolean;
	created_by?: CreatedBy;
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
	created_at: Date;
	updated_at: Date;
	comment?: string;
	survey_marking_criteria: SurveyMarkingCriterion[];
	recommendation_options: RecommendationOption[];
	interviewer_information: InterviewerInformation;
}

export interface SurveySubmitModel {
	name: string;
	comment: string;
	categories: Category[];
	survey_marking_criteria: SurveyMarkingCriterion[];
	recommendation_options: RecommendationOption[];
}

export interface CreateSurveySubmitModel {
	name: string;
	categories: Category[];
	survey_marking_criteria: SurveyMarkingCriterion[];
	recommendation_options: RecommendationOption[];
}
export interface SentSurveyGetModel {
	job_application: Applicant;
	survey_id: SurveyGetModel;
	status: string;
	sent_by: User;
	sent_to: User;
	submitted_survey: Survey;
	user_role: string;
	score: number;
	_id: string;
}

export interface Survey {
	evaluation_form: SurveySubmitModel;
}
