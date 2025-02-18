import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import {
	CandidateAnalyticsJobApplicationByJobseekerResponse,
	CandidateAnalyticsJobApplicationDataResponse,
	CandidateAnalyticsJobSeekerAnalysis,
	CandidateAnalyticsJobSeekerAnalysisPerMonth,
	CandidateAnalyticsJobseekerDataResponse,
	GradientBarComponentDataType,
	InfoWithIconCardData,
	JobSeekerRecentRegistrationResponse,
	JobSeekerRegistrationAnalysisType,
} from '@shared/models/dashboard-data.model';
import { GenderResponse } from '@shared/models/analytics-model';
import { Observable } from 'rxjs';
import { ChartData, ChartDataset } from 'chart.js';
import { ThemeService } from '../../../../admin/settings/theme/theme.service';
import { isNotNullable } from '@shared/utilities/object';
import { NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { yearMonthDay } from '@shared/utilities/dates';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';

@Injectable({ providedIn: 'root' })
export class CandidateAnalyticsService {
	primaryColor;
	constructor(private http: HttpClient, private themeService: ThemeService) {
		const { primary_color } = this.themeService.getSystemColors();
		this.primaryColor = primary_color;
	}

	getJobseekerApplicationData(): Observable<CandidateAnalyticsJobApplicationDataResponse> {
		return this.http.get<CandidateAnalyticsJobApplicationDataResponse>(
			apiPaths.dashboard.candidateAnalytics.jobseekerApplicationData,
		);
	}

	getJobApplicationByJobSeekerData(): Observable<CandidateAnalyticsJobApplicationByJobseekerResponse[]> {
		return this.http.get<CandidateAnalyticsJobApplicationByJobseekerResponse[]>(
			apiPaths.dashboard.candidateAnalytics.jobApplicationByJobSeekerData,
		);
	}
	getJobseekerData() {
		return this.http.get<CandidateAnalyticsJobseekerDataResponse>(
			apiPaths.dashboard.candidateAnalytics.jobseekerData,
		);
	}

	getJobseekerAnalysis({ year }: { year?: string }): Observable<CandidateAnalyticsJobSeekerAnalysis> {
		return this.http.get<CandidateAnalyticsJobSeekerAnalysis>(
			apiPaths.dashboard.candidateAnalytics.jobseekerAnalysis,
			{
				params: new HttpParams().append('year', year ?? ''),
			},
		);
	}

	getJobseekerRecentRegistrations({
		params,
	}: {
		params?: { [key: string]: string | NgbDate };
	}): Observable<JobSeekerRecentRegistrationResponse> {
		let httpParams = new HttpParams();
		httpParams = this.appendParamsToHttpClient(params ?? {}, httpParams);
		return this.http.get<JobSeekerRecentRegistrationResponse>(
			apiPaths.dashboard.candidateAnalytics.jobSeekerRecentRegistrations,
			{ params: httpParams },
		);
	}

	appendParamsToHttpClient(params: { [p: string]: string | NgbDate }, httpParams: HttpParams) {
		if (params) {
			Object.entries(params).forEach(([key, value]) => {
				if (isNotNullable(value)) {
					if (typeof value === 'string') {
						httpParams = httpParams.append(key, value);
					} else {
						httpParams = httpParams.append(key, yearMonthDay(value));
					}
				}
			});
		}
		return httpParams;
	}

	getApplicantsBreakdownByJobApplicationsSchema({
		one_to_five_applications,
		six_to_ten_applications,
		more_than_ten_applications,
	}: {
		one_to_five_applications: number;
		six_to_ten_applications: number;
		more_than_ten_applications: number;
	}): {
		title: string;
		value: number;
	}[] {
		return [
			{
				title: '1-5',
				value: one_to_five_applications,
			},
			{
				title: '6-10',
				value: six_to_ten_applications,
			},
			{
				title: '10+',
				value: more_than_ten_applications,
			},
		];
	}

	getProfilesApplicantsStats({
		completed_profile,
		incomplete_profile,
		inactive_profile,
	}: Omit<
		CandidateAnalyticsJobseekerDataResponse,
		'total_candidate' | 'job_seeker_analysis'
	>): InfoWithIconCardData[] {
		return [
			{
				description: 'dashboard.completed_profiles',
				count: completed_profile,
				icon: 'ri-user-follow-fill text-success',
				backgroundClass: 'bg-success-100',
				textColor: 'text-success',
			},
			{
				description: 'dashboard.incomplete_profiles',
				count: incomplete_profile,
				icon: 'ri-user-unfollow-fill',
				backgroundClass: 'bg-danger-100',
				textColor: 'text-danger',
			},
			{
				description: 'dashboard.inactive_profiles',
				count: inactive_profile,
				icon: 'ri-user-forbid-fill',
				backgroundClass: 'bg-purple-100 opacity-30',
				textColor: 'text-purple',
			},
		];
	}

	getJobSeekerByAnalyticsBarChartData({
		jobseekerAnalysisData,
	}: {
		jobseekerAnalysisData: CandidateAnalyticsJobSeekerAnalysisPerMonth[];
	}): ChartData {
		const labels: string[] = [];
		const data: number[] = [];
		jobseekerAnalysisData.forEach(({ month, doc_count }) => {
			labels.push(month);
			data.push(doc_count);
		});
		return {
			labels,
			datasets: [
				{
					data,
					maxBarThickness: 35,
					borderRadius: 5,
				},
			],
		};
	}

	getJobSeekerRegistrationAnalysis({
		data,
	}: {
		data: CandidateAnalyticsJobseekerDataResponse;
	}): JobSeekerRegistrationAnalysisType[] {
		return [
			{ name: 'dashboard.by_country', path: data.job_seeker_analysis.by_country },
			{ name: 'dashboard.by_city', path: data.job_seeker_analysis.by_city },
			{ name: 'dashboard.by_nationality', path: data.job_seeker_analysis.by_nationality },
			{ name: 'dashboard.by_age_groups', path: data.job_seeker_analysis.by_age_group },
			{
				name: 'dashboard.by_education_backgrounds',
				path: data.job_seeker_analysis.by_education,
			},
		];
	}

	formatGenderResponseForGradientBar({
		totalDocCount,
		gender,
	}: {
		totalDocCount: number;
		gender: GenderResponse;
	}): GradientBarComponentDataType {
		return {
			doc_count: totalDocCount,
			active_jobs_ageing: {
				buckets: Object.entries(gender).map(([key, value]) => {
					return {
						key,
						from: 0,
						to: 0,
						doc_count: value.doc_count,
					};
				}),
			},
		};
	}

	formatDonutChartData({ data }: { data: number[] }): ChartDataset<'doughnut'>[] {
		return [
			{
				data,
				backgroundColor: [
					`${this.primaryColor}`,
					`${this.primaryColor}90`,
					`${this.primaryColor}60`,
					`${this.primaryColor}40`,
				],
			},
		];
	}

	generateYearDropdown({ options, answer }: { options: Option[]; answer: string[] }): DynamicInput {
		return {
			key: 'year',
			placeholder: 'dashboard.year',
			label: '',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: options ?? [],
			validations: {
				exists: false,
			},
			config: {
				hideTopLabel: true,
				isSearchable: false,
				canClearAll: false,
			},
			answer,
		};
	}
}
