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

export interface Value {
	percentage: number;
	name: string;
	total_applications?: number;
	count?: number;
}

export interface Percentage {
	name: string;
	values: Value[];
}

export interface GeoLocation {
	name: string;
	values: number;
}

export interface DashboardDataModel {
	total_number_of_views: number;
	total_number_of_requisitions: number;
	total_published_jobs: number;
	total_job_applications: number;
	average_application_ratio: number;
	average_applicants_per_job_post: number;
	applicants_by_locations: ApplicantsByLocation[];
	job_posting_stats: JobPostingStat[];
	job_applications_stats: JobApplicationsStat[];
	days_to_hire: string;
	avg_views_per_job_post: number;
	delayed_vacancies: DelayedVacancy[];
	percentages: Percentage[];
}
