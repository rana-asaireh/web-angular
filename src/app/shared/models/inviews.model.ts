import { Translation } from './translations.model';

export interface InviewsJob {
	_id?: string;
	title: string;
	country?: string;
	city?: string;
	sector?: string;
	interview_lang: string;
	target_profile: InviewsTargetedProfileItems | undefined;
}

export interface InviewsJobForm extends TargetProfile, CultureFit {
	title: string;
	country: string;
	city: string;
	sector: string;
	interview_lang: string;
}

export interface InviewsJobIds {
	stage_id: string;
	inviews_job_post: string;
	target_profile: InviewsTargetedProfileGetModel;
	interview_language: string;
}

export interface InviewsInvitation {
	invitation_id: string;
	inviews_job_post: string;
	stage_id: string;
}

export interface InviewsInterviewResult {
	status?: string;
	message?: string;
	report_link?: string;
	report_data?: { candidate: { first_name: string; last_name: string } };
	report_pdf_link?: string;
}

export interface InviewsStatusResponse {
	status: string;
	invited_on?: Date;
	invitation_link?: string;
}

export interface TargetProfile {
	[key: string]: number | string | PostDescription[];
}

export interface InvitationResponse {
	invitation_id: string;
	status: string;
}

export interface InvitationBody {
	post_id: string;
	job_application: string;
	stage_id: string;
	candidate: {
		email: string;
		first_name: string;
		last_name: string;
		job_title: string;
	};
}
export interface CultureFit {
	competition: number;
	attention_for_detail: number;
	innovation: number;
	outcome_orientation: number;
	stability: number;
	supportiveness: number;
	team_orientation: number;
}

export interface InviewsJobResponse extends InviewsJob {
	_id: string;
	deleted: boolean;
	shortId: string;
	createdAt: string;
	updatedAt: string;
}

export interface InviewsJobView {
	_id: string;
	title: string;
}

export interface InviewsLookup {
	_id: string;
	name: string;
	key?: string;
	translations?: Translation;
}

export interface BigFiveMapper {
	_id: string;
	version: string;
	extroversion_low_min: number;
	extroversion_low_max: number;
	extroversion_Mid_min: number;
	extroversion_Mid_max: number;
	extroversion_High_min: number;
	extroversion_High_max: number;
	openness_low_min: number;
	openness_low_max: number;
	openness_Mid_min: number;
	openness_Mid_max: number;
	openness_High_min: number;
	openness_High_max: number;
	agreeableness_low_min: number;
	agreeableness_low_max: number;
	agreeableness_Mid_min: number;
	agreeableness_Mid_max: number;
	agreeableness_High_min: number;
	agreeableness_High_max: number;
	conscientiousness_low_min: number;
	conscientiousness_low_max: number;
	conscientiousness_Mid_min: number;
	conscientiousness_Mid_max: number;
	conscientiousness_High_min: number;
	conscientiousness_High_max: number;
	neuroticism_low_min: number;
	neuroticism_low_max: number;
	neuroticism_Mid_min: number;
	neuroticism_Mid_max: number;
	neuroticism_High_min: number;
	neuroticism_High_max: number;
}

export interface calculationResult extends CultureFit {
	agreeableness: string;
	conscientiousness: string;
	extroversion: string;
	neuroticism: string;
	openness: string;
}

export interface InviewsSubscription {
	no_of_credits: number;
	used_credits: number;
	start_date: string;
	end_date: string | null;
	suspend: boolean;
	renewal: boolean;
	plan_title: string;
	days: number;
	status: string;
	translations: Translation;
}

export interface inviewsInvitationStatus {
	status: string;
	invited_on?: Date;
	invitation_link?: string;
}

export interface InviewsJobDetails {
	name: string;
}
export interface InviewsTypes {
	docs: InviewsType[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage: any;
	nextPage: any;
}

export interface InviewsType {
	preferences: Preferences;
	_id: string;
	name: string;
	__v: number;
	created_at: string;
	items: string[];
	key: string;
	translations: Translation;
	updated_at: string;
}

export interface PostDescription {
	levels: Levels;
	percentages_for_level: PercentageForLevels;
	key: string;
	name: string;
	value: number;
}

export interface Levels {
	level_1: string;
	level_2: string;
	level_3: string;
	level_4: string;
}
export interface PercentageForLevels {
	level_1: number;
	level_2: number;
	level_3: number;
	level_4: number;
}

export interface Preferences {
	test_pass_percentage: boolean;
	weight: boolean;
}

export interface InviewsTargetedProfiles {
	_id: string;
	name: string;
	docs: InviewsTargetedProfileGetModel[];
	totalDocs: number;
	limit: number;
}

export interface InviewsTargetedProfileGetModel extends InviewsTargetedProfile {
	_id: string;
	deleted: boolean;
	created_at?: string;
}
export interface InviewsTargetedProfile {
	name: string;
	target_profile_type: string | InviewsType;
	test_pass_percentage?: number;
	items: InviewsTargetedProfileItems;
}

export interface InviewsTargetedProfileItems {
	[key: string]: { value: number; weight?: number };
}

export interface SelectedInviewsData {
	country: string;
	city: string;
	sector: string;
	[key: string]: InviewsTargetedProfileGetModel | string;
}
