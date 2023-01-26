import { JobSeeker } from './applicant';
import { Translation } from './translations.model';

export interface ApplicantsByLocation {
	country: string;
	count: number;
}

export interface DateInfo {
	month: number;
	year: number;
}

export interface JobPostingStat {
	_id: DateInfo;
	count: number;
}

export interface JobApplicationsStat {
	_id: DateInfo;
	count: number;
}

export interface DelayedVacancy {
	_id: string;
	count: number;
}

export interface Total {
	active_count: number;
	expired_count: number;
	on_hold_count: number;
	cancelled_count: number;
}

export interface Hired {
	active_count: number;
	expired_count: number;
	on_hold_count: number;
	cancelled_count: number;
}

export interface NonHired {
	active_count: number;
	expired_count: number;
	on_hold_count: number;
	cancelled_count: number;
}

export interface JobAnalysis {
	total: Total;
	hired: Hired;
	non_hired: NonHired;
}

export interface AnalysisItemValue {
	percentage: number;
	name: string | object;
	total_applications?: number;
	count?: number;
}

export interface AnalysisItem {
	name: string;
	translations: Translation;
	values: AnalysisItemValue[];
}

export interface CommonKeyword {
	_id: string;
	count: number;
}

export interface Search {
	total_searches: number;
	common_keywords: CommonKeyword[];
}

export interface DashboardDataModel {
	total_number_of_views: number;
	total_number_of_requisitions: number;
	total_published_jobs: number;
	total_job_applications: number;
	average_application_ratio: number | string;
	average_applicants_per_job_post: number | string;
	applicants_by_locations: ApplicantsByLocation[];
	job_posting_stats: JobPostingStat[];
	job_applications_stats: JobApplicationsStat[];
	days_to_hire: string;
	avg_views_per_job_post: number | string;
	delayed_vacancies: DelayedVacancy[];
	job_analysis: JobAnalysis;
	avg_cost_per_hire: number | string;
	percentages: AnalysisItem[];
	search: Search;
	total_number_of_successful: number;
	total_number_of_balance: number;
	total_number_of_sourcing: number;
	total_number_of_transfer: number;
	cancelled_job: number;
	total_on_hold_count: number;
	stage_count: StageCount[];
}

export interface StageCount {
	_id: string;
	name: string;
	translations: Translation;
	count: number;
}

export interface ApplicationDetails {
	jobseeker: JobSeeker;
	gender: Translation;
	nationality: Translation;
	highest_education: Translation;
	job_title: string;
}

export interface ApplicationDetailsList {
	docs: ApplicationDetails[];
	page: number;
	totalDocs: number;
	limit: number;
}

export interface DashboardTableColumn {
	header: string;
	key: string;
}

export interface DashboardTableRow {
	[key: string]: string | number | DashboardTableButton;
}

export interface DashboardTableButton {
	isButton: boolean;
	icon: string;
	clicked: () => void;
}
