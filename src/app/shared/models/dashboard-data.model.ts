import { ApprovedByJobSeeker, Applicant } from './applicant';
import { AggregationBucket, Aggregations, Hits, ValueBucket } from './elastic.model';
import { PaginatedResponse } from './paginated.model';
import { Translation } from './translations.model';
import { ApproversData } from '@shared/models/hiring-offer.model';
import { DropdownItem, DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { Comment } from './team-feeds.model';
import { Stage } from './stages.model';
import { GenderResponse } from '@shared/models/analytics-model';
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
	key: string;
	doc_count: number;
}

export interface DelayedVacanciesElastic {
	buckets: DelayedVacancy[];
}

export interface MonthlyDataElastic {
	buckets: MonthlyData[];
}

export interface MonthlyData {
	key_as_string: string;
	doc_count: number;
	key: number;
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

export interface DashboardDataModel extends JobPostsCount, AverageNumbers, SearchKeyWords {
	job_posting_stats?: MonthlyData[];
	job_applications_stats?: MonthlyData[];
	delayed_vacancies?: DelayedVacancy[];
	job_analysis?: JobAnalysis;
	percentages?: Percentage;
	stage_count?: FunnelAnalytics[];
	funnelAnalyticsStages?: FunnelAnalytics[];
}

export interface StageCount {
	_id: string;
	name: string;
	translations: Translation;
	count: number;
}

export interface AverageNumbers {
	average_applicants_per_job_post?: number | string;
	average_application_ratio?: number | string;
	avg_cost_per_hire?: number | string;
	avg_views_per_job_post?: number | string;
	days_to_hire?: string;
	total_job_applications?: number;
	total_number_of_views?: number;
	total_number_of_rejected_offers?: number;
}

export interface Percentage {
	applications?: {
		applicants_by_locations?: Aggregations[];
		age_group: Aggregations;
		country: Aggregations;
		education: Aggregations;
		gender: Aggregations;
		nationality: Aggregations;
		sector: Aggregations;
		hiring_sources_percentage: FunnelAnalytics[];
		hiring_types_percentage: FunnelAnalytics[];
	};
	job_application_response?: FunnelAnalytics[];
	total?: number;
}

export interface FunnelAnalytics {
	_id?: string;
	name: string;
	percentage?: number;
	count?: number;
	order?: number;
	total_applications?: number;
}
export interface SearchKeyWords {
	search?: Search;
}
export interface JobPostsCount {
	total_number_of_balance?: number;
	total_number_of_requisitions?: number;
	total_number_of_sourcing?: number;
	total_number_of_successful?: number;
	total_number_of_transfer?: number;
	total_on_hold_count?: number;
	total_published_jobs?: number;
	cancelled_job?: number;
	total_number_of_vacancies?: number;
}

export interface JobPostDataElastic extends AverageNumbers, JobPostsCount {
	delayed_vacancies: DelayedVacancy[];
	job_analysis: JobAnalysis;
	job_posting_stats: MonthlyData[];
}

export interface JobApplicationDataElastic {
	days_to_hire: string;
	percentage: Percentage;
	total_number_of_transfer: number;
	jobAnalysis: JobAnalysis;
	jobPostCount: JobPostsCount;
	jobPostingStats: MonthlyDataElastic;
	total_number_of_rejected_offers?: number;
}

export interface StagesElasticResponse {
	stages: { current_stage: { buckets: StageAggregationBucket[] } };
	total: number;
}

export interface StageAggregationBucket extends AggregationBucket {
	order?: number;
}

export interface DashboardTableColumn {
	header: string;
	key: string;
	isMainCol?: boolean;
}

export interface MonthlyDashboard {
	id: number;
	label: string;
	value: number;
	percentage?: number;
}

export interface DashboardTableRow {
	[key: string]: string | number | DashboardTableButton;
}

export interface DashboardTableButton {
	isButton: boolean;
	icon: string;
	clicked: () => void;
}

export interface DashboardOffer {
	_id: string;
	org_structure: string;
	candidate_name: string;
	candidate_email: string;
	reference_number: number;
	job_number: number;
	job_title: string;
	approved_by_approvers: number;
	offer_file: string;
	created_at: Date;
	translations: Translation;
	approvers: ApproversData;
	approved_by_jobseeker: ApprovedByJobSeeker;
	country: DropdownItem;
	city: DropdownItem[];
	candidate_nationality: DropdownListItem;
	user_roles: { name: string; translations: Translation }[];
	approvers_first: boolean;
}

export interface DashboardOffersList extends PaginatedResponse {
	docs: DashboardOffer[];
}

export interface LatestActivitiesItem {
	job_application: Applicant;
	stage: Stage;
	comments: Comment;
}

export interface JobsTitlesList extends PaginatedResponse {
	docs: JobsTitleItem[];
}

export interface JobsTitleItem {
	_id: string;
	basic_details: {
		title: string;
	};
	translations?: Translation;
}

export interface FilterPayload {
	job_title?: string;
	rejection_date_from?: { [key in string]: number };
	rejection_date_to?: { [key in string]: number };
	acceptance_date_from?: { [key in string]: number };
	acceptance_date_to?: { [key in string]: number };
	page?: number;
	active?: boolean;
	isRejectedOfferType?: boolean;
	name?: string;
	term?: string;
	order?: string;
	search?: string;
}

export interface LastStageJobsResponse {
	docs: {
		_id: string;
		basic_details: {
			title: string;
		};
		translations: {
			[key: string]:
				| {
						title: string;
						job_description: string;
						job_requirements: string;
				  }
				| undefined;
		};
		job_post_number: number;
		jobseeker_count: number;
	}[];
	totalDocs: number;
	limit: number;
}

export interface ColumnsSchema {
	key: string;
	header: string;
}

export interface JobSourcingItem {
	count: number;
	source: string;
	icon: string;
	backgroundColor: string;
}

export interface CandidateAnalyticsJobseekerDataResponse {
	total_candidate: number;
	inactive_profile: number;
	completed_profile: number;
	incomplete_profile: number;
	job_seeker_analysis: {
		by_age_group: JobseekerByAnalysisItem[];
		by_city: JobseekerByAnalysisItem & { value: ValueBucket }[];
		by_country: JobseekerByAnalysisItem & { value: ValueBucket }[];
		by_education: JobseekerByAnalysisItem & { value: ValueBucket }[];
		by_nationality: JobseekerByAnalysisItem & { value: ValueBucket }[];
		gender: GenderResponse;
	};
}

export interface InfoWithIconCardData {
	count: number;
	description: string;
	icon: string;
	backgroundClass: string;
	textColor: string;
	isLargeContainer?: boolean;
}

export interface JobSeekerRegistrationSources {
	agency: number;
	job_portal: number;
	other: number;
	social_media: number;
}

export interface CandidateAnalyticsJobApplicationDataResponse {
	gender: GenderResponse;
	job_seeker_registration_sources: JobSeekerRegistrationSources;
	total_applicants: number;
	total_applications: number;
}

export interface CandidateAnalyticsJobApplicationByJobseekerResponse {
	one_to_five_applications: number;
	six_to_ten_applications: number;
	more_than_ten_applications: number;
}

export interface JobseekerByAnalysisItem {
	key: string;
	doc_count: number;
}

export interface JobSeekerRegistrationAnalysisType {
	name: string;
	path: (JobseekerByAnalysisItem & { value: ValueBucket }[]) | JobseekerByAnalysisItem[];
}

export interface GradientBarComponentDataType {
	doc_count: number;
	active_jobs_ageing: {
		buckets: {
			key: string;
			from: number;
			to: number;
			doc_count: number;
		}[];
	};
}

export interface JobApplicationData {
	gender: GenderResponse;
	job_seeker_registration_sources: JobSeekerRegistrationSources;
	total_applicants: number;
	total_applications: number;
}

export interface CandidateAnalyticsJobSeekerAnalysisPerMonth {
	year: string;
	month: string;
	doc_count: number;
}

export interface CandidateAnalyticsJobSeekerAnalysis {
	job_seekers_analysis_per_month: CandidateAnalyticsJobSeekerAnalysisPerMonth[];
	years_dropdown: string[];
}

export interface JobSeekerRecentRegistrationResponse {
	hits: Hits;
}
