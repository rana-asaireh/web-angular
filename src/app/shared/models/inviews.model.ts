import { Translation } from './translations.model';

export interface InviewsJob {
	title: string;
	country: string;
	city: string;
	sector: string;
	interview_lang: string;
	target_profile: TargetProfile;
	culture_fit: CultureFit;
}

export interface TargetProfile {
	agreeableness: number;
	conscientiousness: number;
	extroversion: number;
	neuroticism: number;
	openness: number;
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
	translations?: Translation;
}
