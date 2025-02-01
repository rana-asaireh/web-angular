import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import {
	GradientBarComponentDataType,
	JobApplicationData,
	JobseekerData,
	JobSeekerRegistrationAnalysisType,
	ProfileApplicantsStats,
} from '@shared/models/dashboard-data.model';
import { GenderResponse } from '@shared/models/analytics-model';

@Injectable({
	providedIn: 'root',
})
export class CandidateAnalyticsService {
	constructor(private http: HttpClient) {}

	getJobseekerData() {
		return this.http.get<JobseekerData>(apiPaths.dashboard.jobseekerData);
	}

	getJobseekerApplicationData() {
		return this.http.get<JobApplicationData>(apiPaths.dashboard.jobseekerApplicationData);
	}

	getApplicantsBreakdownByJobApplicationsSchema({
		data,
	}: {
		data: { one_to_five_applications: number; six_to_ten_applications: number; more_than_ten_applications: number };
	}) {
		return [
			{
				title: '1-5',
				value: data?.one_to_five_applications,
			},
			{
				title: '6-9',
				value: data?.six_to_ten_applications,
			},
			{
				title: '+10',
				value: data?.more_than_ten_applications,
			},
		];
	}

	getProfilesApplicantsStats({ data }: { data: JobseekerData }): ProfileApplicantsStats[] {
		return [
			{
				description: 'dashboard.completed_profiles',
				total: data.completed_profile,
				icon: 'ri-user-follow-fill text-success',
				backgroundClass: 'bg-success-100',
				textColor: 'text-success',
			},
			{
				description: 'dashboard.incomplete_profiles',
				total: data.incomplete_profile,
				icon: 'ri-user-unfollow-fill',
				backgroundClass: 'bg-danger-100',
				textColor: 'text-danger',
			},
			{
				description: 'dashboard.inactive_profiles',
				total: data.inactive_profile,
				icon: 'ri-user-forbid-fill',
				backgroundClass: 'bg-purple-100 opacity-30',
				textColor: 'text-purple',
			},
			// {
			// 	description: 'dashboard.total_no_of_applications',
			// 	total: 4,
			// 	icon: 'ri-briefcase-line text-secondary',
			// },
			// //TODO: replace with internal database settings
			// ...(true
			// 	? [
			// 			{
			// 				description: 'dashboard.no_of_internal_databas_profiles',
			// 				total: 6,
			// 				icon: 'ri-user-received-fill text-secondary',
			// 			},
			// 	  ]
			// 	: []),
		];
	}

	getJobSeekersExperienceYearsEducationBackground(): any {
		return {
			responsive: true,
			indexAxis: 'y',
			scales: {
				x: {
					beginAtZero: true,
				},
			},
			plugins: {
				legend: {
					display: true,
					position: 'top',
				},
			},
		};
	}

	//TODO: this is dummy data, should be removed after integration
	getRegistrationSourcesByGender(): any {
		return {
			male: {
				translations: {
					AR: {
						job_post: 'ذكر 1',
						job_seeker: 'ذكر',
					},
					EN: {
						job_post: 'Male 1',
						job_seeker: 'Male',
					},
				},
				doc_count: 5,
			},
			female: {
				translations: {
					AR: {
						job_post: 'انثى',
						job_seeker: 'انثىaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
					},
					EN: {
						job_post: 'Female',
						job_seeker: 'Femalessssssssssssssssssssssssssssssss',
					},
				},
				doc_count: 5,
			},
			not_specified: {
				translations: {
					AR: 'غير محدد',
					EN: 'Not Specified',
				},
				doc_count: 5,
			},
		};
	}

	//TODO: this is dummy data, should be removed after integration
	getRegistrationSourcesByGenderTotal(): any {
		return 15;
	}

	//TODO: this is dummy data, should be removed after integration
	getApplicantsFunnelItem(): any {
		return {
			buckets: [
				{
					key: '635e73a1af82df002509151a',
					doc_count: 512,
					value: {
						doc_count_error_upper_bound: 0,
						sum_other_doc_count: 0,
						buckets: [
							{
								key: 'Jordan',
								doc_count: 512,
							},
						],
					},
				},
				{
					key: '635e73a1af82df00250914ca',
					doc_count: 277,
					value: {
						doc_count_error_upper_bound: 0,
						sum_other_doc_count: 0,
						buckets: [
							{
								key: 'Algeria',
								doc_count: 246,
							},
							{
								key: 'Algeriaa',
								doc_count: 31,
							},
						],
					},
				},
				{
					key: '635e73a1af82df00250914c8',
					doc_count: 187,
					value: {
						doc_count_error_upper_bound: 0,
						sum_other_doc_count: 0,
						buckets: [
							{
								key: 'Afghanistan',
								doc_count: 187,
							},
						],
					},
				},
			],
		};
	}

	//TODO: this is dummy data, should be removed after integration
	getApplicantsFunnelJobPosts(): any {
		return [
			{
				jobTitle: 'Social Media Specialist',
				company: 'SMARTZIN',
				location: 'Dubai, United Arab Emirates',
				postedDate: '16 February, 2022',
				daysAgo: 24,
				totalViews: 647,
				totalApplications: 798,
			},
			{
				jobTitle: 'Content Creator',
				company: 'SMARTZIN',
				location: 'Dubai, United Arab Emirates',
				postedDate: '16 February, 2022',
				daysAgo: 24,
				totalViews: 426,
				totalApplications: 130,
			},
			{
				jobTitle: 'QA Engineer',
				company: 'SMARTZIN',
				location: 'Dubai, United Arab Emirates',
				postedDate: '16 February, 2022',
				daysAgo: 24,
				totalViews: 423,
				totalApplications: 154,
			},
			{
				jobTitle: 'UI Designer',
				company: 'SMARTZIN',
				location: 'Dubai, United Arab Emirates',
				postedDate: '16 February, 2022',
				daysAgo: 24,
				totalViews: 561,
				totalApplications: 994,
			},
		];
	}

	//TODO: this is dummy data, should be removed after integration

	getJobSeekerByAnalytics(): any {
		return [
			{
				closed_vacancies: 16,
				open_vacancies: 18015,
				key: '635e73a1af82df002509151a',
				key_as_string: 'Jordan',
			},
			{
				closed_vacancies: 3,
				open_vacancies: 2655,
				key: '635e73a1af82df00250914c9',
				key_as_string: 'Albania',
			},
			{
				closed_vacancies: 1,
				open_vacancies: 294,
				key: '635e73a1af82df00250914cb',
				key_as_string: 'Andorra',
			},
			{
				closed_vacancies: 5,
				open_vacancies: 1004,
				key: '635e73a1af82df00250914c8',
				key_as_string: 'Afghanistan',
			},
			{
				closed_vacancies: 1,
				open_vacancies: 757,
				key: '635e73a1af82df00250914ca',
				key_as_string: 'Algeria',
			},
			{
				closed_vacancies: 1,
				open_vacancies: 5263,
				key: '635e73a1af82df00250914d0',
				key_as_string: 'Austria',
			},
			{
				closed_vacancies: 0,
				open_vacancies: 78,
				key: '635e73a1af82df0025091558',
				key_as_string: 'Saudi Arabia',
			},
			{
				closed_vacancies: 0,
				open_vacancies: 506,
				key: '635e73a1af82df0025091583',
				key_as_string: 'Zambiaيب',
			},
			{
				closed_vacancies: 0,
				open_vacancies: 12,
				key: '635e73a1af82df002509153b',
				key_as_string: 'Nepal',
			},
			{
				closed_vacancies: 0,
				open_vacancies: 23,
				key: '635e73a1af82df00250914cf',
				key_as_string: 'Australia',
			},
		];
	}

	//TODO: this is dummy data, should be removed after integration
	getJobSeekerByAnalyticsBarChartData(): any {
		return {
			labels: ['2006', '2007', '2008', '2009', '2010', '2011', '2012', '2006', '2007', '2008', '2009', '2010'],
			datasets: [
				{
					data: [65, 59, 80, 81, 56, 55, 40, 65, 59, 80, 81, 56],
					label: 'Series A',
					maxBarThickness: 35,
					borderRadius: 5,
				},
			],
		};
	}

	//TODO: this is dummy data, should be removed after integration
	getJobSeekersCurrentSalaryAnalysisTableHeaders() {
		return [
			'job_title',
			'min_salary',
			'max_salary',
			'avg_salary',
			'avg_expected_salary',
			'experience_level',
			'count',
			'from_median',
		];
	}

	//TODO: this is dummy data, should be removed after integration
	getJobSeekersCurrentSalaryAnalysisTableData(): {
		job_title: string;
		min_salary: string;
		max_salary: string;
		avg_salary: string;
		avg_expected_salary: string;
		experience_level: string;
		count: string;
		from_median: string;
	}[] {
		return [
			{
				job_title: 'Software Engineer',
				min_salary: '50000',
				max_salary: '120000',
				avg_salary: '85000',
				avg_expected_salary: '87000',
				experience_level: 'Mid-level',
				count: '200',
				from_median: '5000',
			},
			{
				job_title: 'Frontend Developer',
				min_salary: '45000',
				max_salary: '100000',
				avg_salary: '75000',
				avg_expected_salary: '77000',
				experience_level: 'Junior',
				count: '150',
				from_median: '2000',
			},
			{
				job_title: 'Backend Developer',
				min_salary: '60000',
				max_salary: '130000',
				avg_salary: '90000',
				avg_expected_salary: '92000',
				experience_level: 'Senior',
				count: '180',
				from_median: '7000',
			},
			{
				job_title: 'Data Scientist',
				min_salary: '70000',
				max_salary: '150000',
				avg_salary: '110000',
				avg_expected_salary: '115000',
				experience_level: 'Mid-level',
				count: '120',
				from_median: '5000',
			},
			{
				job_title: 'DevOps Engineer',
				min_salary: '55000',
				max_salary: '125000',
				avg_salary: '85000',
				avg_expected_salary: '86000',
				experience_level: 'Senior',
				count: '100',
				from_median: '1000',
			},
		];
	}

	//TODO: this is dummy data, should be removed after integration
	getRecentRegistrationsUsers(): any {
		return [
			{
				name: 'Mohammad Ali',
				jobTitle: 'Technical Writer',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/0000FF',
			},
			{
				name: 'Leslie Alexander',
				jobTitle: 'Database Administrator',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FF0000',
			},
			{
				name: 'Jenny Wilson',
				jobTitle: 'System Administrator',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/00FF00',
			},
			{
				name: 'Jane Cooper',
				jobTitle: 'Database Administrator',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FFFF00',
			},
			{
				name: 'Wade Warren',
				jobTitle: 'Cybersecurity Analyst',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FFA500',
			},
			{
				name: 'Cameron Williamson',
				jobTitle: 'Cybersecurity Analyst',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FF00FF',
			},
			{
				name: 'Cameron Williamson',
				jobTitle: 'Cybersecurity Analyst',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FF00FF',
			},
			{
				name: 'Cameron Williamson',
				jobTitle: 'Cybersecurity Analyst',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FF00FF',
			},
			{
				name: 'Cameron Williamson',
				jobTitle: 'Cybersecurity Analyst',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FF00FF',
			},
			{
				name: 'Cameron Williamson',
				jobTitle: 'Cybersecurity Analyst',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FF00FF',
			},
			{
				name: 'Cameron Williamson',
				jobTitle: 'Cybersecurity Analyst',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FF00FF',
			},
			{
				name: 'Cameron Williamson',
				jobTitle: 'Cybersecurity Analyst',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FF00FF',
			},
			{
				name: 'Cameron Williamson',
				jobTitle: 'Cybersecurity Analyst',
				country: 'United Arab Emirates',
				profileImage: 'https://via.placeholder.com/150/FF00FF',
			},
		];
	}

	//TODO: this is dummy data, should be removed after integration
	getJobSeekerExperienceYearsEducationBackgroundBarChartData(): any {
		return {
			labels: ['2006', '2007', '2008', '2009', '2010', '2011', '2012'],
			datasets: [
				{
					data: [65, 59, 80, 81, 56, 55, 40],
					label: 'Series A',
					//TODO: get system colors and generate it in way to support all chats type (create service and get it here) as default
					backgroundColor: ['#075169', '#8f5656', '#455f5f'],
					borderColor: ['#075169', '#8f5656', '#455f5f'],
					hoverBackgroundColor: ['#075169', '#8f5656', '#455f5f'],
					hoverBorderColor: ['#075169', '#8f5656', '#455f5f'],
				},
			],
		};
	}

	getJobSeekerRegistrationAnalysis({ data }: { data: JobseekerData }): JobSeekerRegistrationAnalysisType[] {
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
}
