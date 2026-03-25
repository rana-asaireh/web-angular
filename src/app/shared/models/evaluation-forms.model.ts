import { FormGroup } from '@angular/forms';
import { JobSeeker } from './applicant';
import { CreatedBy } from './hiring-offer.model';
import { Interviewer, InterviewGETModel } from './interview.model';
import { Translation } from './translations.model';

export interface EvaluationForms {
	docs: EvaluationForm[];
	totalDocs: number;
	limit: number;
}
export interface EvaluationForm {
	_id: string;
	name: string;
	deleted?: boolean;
	translations: Translation;
	created_by?: CreatedBy;
}

export interface Criterion {
	_id: string;
	display_name: string;
	weight: number;
	type: string;
	value?: number;
	not_calculated?: boolean;
	question_number?: number;
	optional?: number;
}

export interface Category {
	_id: string;
	name: string;
	criteria: Criterion[];
	weight: number;
	comment?: string;
	number_of_free_questions: number;
	translations?: Translation;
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

export interface InterviewerInformation {
	name: string;
	date: string;
	role: string;
}

export interface EvaluationFormGetModel {
	deleted: boolean;
	_id: string;
	name: string;
	categories: Category[];
	__v: number;
	created_at: Date;
	updated_at: Date;
	comment?: string;
	evaluation_marking_criteria: EvaluationMarkingCriterion[];
	recommendation_options: RecommendationOption[];
	interviewer_information: InterviewerInformation;
	show_comment: boolean;
}

export interface EvaluationFormSubmitModel {
	name: string;
	comment: string;
	categories: Category[];
	evaluation_marking_criteria: EvaluationMarkingCriterion[];
	recommendation_options: RecommendationOption[];
	interviewer_information: InterviewerInformation;
}

export interface EvaluationSubmitModel {
	evaluation_form: EvaluationFormSubmitModel;
	submitted?: boolean;
	evaluation_file?: string;
}

export interface EvaluationContentToBeViewed {
	content: string;
	inputs: {
		categories: Category[];
		form: FormGroup;
		isPreview: boolean;
		formValue: any;
		disableForm?: boolean;
		totalScore: number;
		content?: string;
		candidateName?: string;
		candidate_reference_no?: string;
		markingCriteria: EvaluationMarkingCriterion[];
		recommendationOptions: RecommendationOption[];
		evaluationFormName?: string;
		interviewId: string;
		themeContent: string;
		showComment?: boolean;
		layoutVariables?: { [key: string]: string };
		interviewers?: Interviewer[];
		isApproverView?: boolean;
		interview?: InterviewGETModel;
		jobseeker?: JobSeeker;
		scoreFullMark?: number;
		evaluationFormScore?: number;
		hideQuestionWeight?: boolean;
		evaluationFormGeneralCommentsRequired?: boolean;
		surveyId?: string;
		surveyName?: string;
	};
}
