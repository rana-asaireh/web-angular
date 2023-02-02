import { Component, OnDestroy, OnInit } from '@angular/core';
import { DashboardService } from '../service/dashboard.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { AnalyticsDetailsModalComponent } from '@shared/components/analytics/analytics-details-modal/analytics-details-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { HIDDEN_FIELDS } from '@shared/constants/general';
import { Subject } from 'rxjs';
import { DashboardDataModel, MonthlyDashboard, MonthlyData } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-dashboard-wrapper',
	templateUrl: './dashboard-wrapper.component.html',
	styleUrls: ['./dashboard-wrapper.component.scss'],
})
export class DashboardWrapperComponent implements OnInit, OnDestroy {
	analytics!: DashboardDataModel;
	countriesData: any[] = [];
	requisitionStatistics = {};
	publishJobsStatistics = {};
	averageApplicationRatio = 'N/A';
	averageApplicantsPerJobPost = 'N/A';
	averageViewsPerJobPost = 'N/A';
	averageCostPerHire = 'N/A';
	jobPosting!: MonthlyDashboard[];
	jobApplications!: MonthlyDashboard[];
	defaultCurrency = '';
	daysToHire = '';
	searchQuery = '';
	hiddenFields = HIDDEN_FIELDS;
	formGroup = new FormGroup({});
	websiteSettings!: WebsiteSettings;
	isDestroyed = new Subject();
	constructor(
		private dashboardService: DashboardService,
		public websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.getAdvancedFiltersData();
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.defaultCurrency = settings.default_currency;
			this.websiteSettings = settings;
		});
	}

	getAdvancedFiltersData($event: any = ''): void {
		this.searchQuery = $event;
		this.resetAnalytics();
		this.loadApi('getJobApplicationData');
		this.loadApi('getJobPostData');
		// this.loadApi('jobAnalysis');
		// this.loadApi('jobPostingStats');
		this.loadApi('totalKeywordSearch');
		// this.loadApi('delayedVacancies');
		// this.loadApi('averageNumber');
		// this.loadApi('jobPostCount');
		// this.loadApi('jobApplicationPercentages');
		this.loadApi('funnelAnalytics');
		setTimeout(() => console.log(this.analytics), 3000);
	}

	initializeJobPostingAndJobApplication() {
		this.jobPosting = [
			{ id: 1, label: 'dashboard.month_jan', value: 0 },
			{ id: 2, label: 'dashboard.month_feb', value: 0 },
			{ id: 3, label: 'dashboard.month_mar', value: 0 },
			{ id: 4, label: 'dashboard.month_apr', value: 0 },
			{ id: 5, label: 'dashboard.month_may', value: 0 },
			{ id: 6, label: 'dashboard.month_jun', value: 0 },
			{ id: 7, label: 'dashboard.month_jul', value: 0 },
			{ id: 8, label: 'dashboard.month_aug', value: 0 },
			{ id: 9, label: 'dashboard.month_sep', value: 0 },
			{ id: 10, label: 'dashboard.month_oct', value: 0 },
			{ id: 11, label: 'dashboard.month_nov', value: 0 },
			{ id: 12, label: 'dashboard.month_dec', value: 0 },
		];
		this.jobApplications = JSON.parse(JSON.stringify(this.jobPosting));
	}

	resetAnalytics(): void {
		this.initializeJobPostingAndJobApplication();
		this.analytics = {};
		this.requisitionStatistics = {};
		this.publishJobsStatistics = {};
		this.countriesData = [];
		this.daysToHire = '';
		this.averageApplicationRatio = 'N/A';
		this.averageApplicantsPerJobPost = 'N/A';
		this.averageViewsPerJobPost = 'N/A';
		this.averageCostPerHire = 'N/A';
	}

	processAverageData(data: any): void {
		this.averageApplicationRatio =
			data.average_application_ratio && data.average_application_ratio !== 'N/A'
				? String((parseFloat(String(data.average_application_ratio)) * 100).toFixed(2))
				: 'N/A';
		this.averageApplicantsPerJobPost =
			data.average_applicants_per_job_post && data.average_applicants_per_job_post !== 'N/A'
				? Number(data.average_applicants_per_job_post).toFixed(2)
				: 'N/A';
		this.averageViewsPerJobPost =
			data.avg_views_per_job_post && data.avg_views_per_job_post !== 'N/A'
				? Number(data.avg_views_per_job_post).toFixed(2)
				: 'N/A';
		this.averageCostPerHire =
			data.avg_cost_per_hire && data.avg_cost_per_hire !== 'N/A'
				? this.defaultCurrency + ' ' + Number(data.avg_cost_per_hire).toFixed(2)
				: 'N/A';
	}

	processCountriesData(data: any): void {
		this.countriesData = data.buckets?.map((bucket: any) => {
			if (bucket.value?.buckets[0]?.key) {
				return [bucket.value?.buckets[0]?.key.toLowerCase(), bucket.doc_count];
			}
			return [];
		});
	}

	processMonthlyDashboardData(monthlyDashboard: MonthlyDashboard[], data: MonthlyData[], total: number): void {
		monthlyDashboard.map((item: MonthlyDashboard) => {
			item.value =
				data.find((value: any) => {
					return item.id === +value.key_as_string.slice(0, 2);
				})?.doc_count || 0;

			// convert the value to percentage
			const percentage = (Number(item.value) / Number(total)) * 100;
			item.percentage = isNaN(percentage) ? 0 : percentage;
		});
	}

	processRequisitionStatistics(data: any): void {
		this.requisitionStatistics = {
			main: {
				value: this.analytics.total_number_of_requisitions,
				label: 'dashboard.total_number_of_requisition',
			},
			sub: [
				{
					title: '',
					statistics: [
						{
							value: data.active_count,
							label: 'dashboard.active_jobs',
						},
						{
							value: data.expired_count,
							label: 'dashboard.expired_jobs',
						},
						{
							value: data.on_hold_count,
							label: 'dashboard.jobs_on_hold',
						},
					],
				},
			],
		};
	}

	processPublishedJobsStatistics(data: any): void {
		this.publishJobsStatistics = {
			main: {
				value: this.analytics.total_published_jobs,
				label: 'dashboard.publish_jobs',
			},
			sub: [
				{
					title: 'dashboard.hired',
					statistics: [
						{
							value: data.hired.active_count,
							label: 'dashboard.active_jobs',
						},
						{
							value: data.hired.expired_count,
							label: 'dashboard.expired_jobs',
						},
						{
							value: data.hired.on_hold_count,
							label: 'dashboard.jobs_on_hold',
						},
						{
							value: data.hired.cancelled_count,
							label: 'dashboard.jobs_canceled',
						},
					],
				},
				{
					title: 'dashboard.non_hired',
					statistics: [
						{
							value: data.non_hired.active_count,
							label: 'dashboard.active_jobs',
						},
						{
							value: data.non_hired.expired_count,
							label: 'dashboard.expired_jobs',
						},
						{
							value: data.non_hired.on_hold_count,
							label: 'dashboard.jobs_on_hold',
						},
						{
							value: data.non_hired.cancelled_count,
							label: 'dashboard.jobs_canceled',
						},
					],
				},
			],
		};
	}

	openAnalyticsDetailsModal($event: any, api: string): void {
		const analyticsDetailsModalReference = this.modalService.open(AnalyticsDetailsModalComponent, {
			size: 'lg',
			centered: true,
		});

		analyticsDetailsModalReference.componentInstance.id = $event._id?._id || $event._id;
		analyticsDetailsModalReference.componentInstance.api = api;
		analyticsDetailsModalReference.componentInstance.searchQuery = this.searchQuery;
		analyticsDetailsModalReference.result.then(
			() => {},
			() => {},
		);
	}

	mapClicked($event: any): void {
		this.openAnalyticsDetailsModal($event.docs[0], 'getApplicantsByCountryDetails');
	}

	loadApi(name: string): void {
		const apis = {
			//
			getJobPostData: () => {
				this.dashboardService.getJobPostData(this.searchQuery).subscribe(data => {
					this.analytics = {
						...this.analytics,
						...data,
					};
					this.processAverageData(this.analytics);
					if (this.analytics.job_posting_stats && this.analytics.total_published_jobs) {
						this.processMonthlyDashboardData(
							this.jobPosting,
							this.analytics.job_posting_stats,
							this.analytics.total_published_jobs,
						);
					}
					if (this.analytics.total_job_applications && this.analytics.job_applications_stats) {
						this.processMonthlyDashboardData(
							this.jobPosting,
							this.analytics.job_applications_stats,
							this.analytics.total_job_applications,
						);
					}
					this.processRequisitionStatistics(this.analytics.job_analysis?.total);
					this.processPublishedJobsStatistics(this.analytics.job_analysis);
				});
			},
			getJobApplicationData: () => {
				this.dashboardService.getJobApplicationData(this.searchQuery).subscribe(data => {
					this.analytics = {
						...this.analytics,
						...data,
						applicants_by_locations: data.percentage?.applications?.applicants_by_locations,
					};
					if (this.analytics.total_job_applications && this.analytics.job_applications_stats) {
						this.processMonthlyDashboardData(
							this.jobPosting,
							this.analytics.job_applications_stats,
							this.analytics.total_job_applications,
						);
					}
				});
			},
			// jobAnalysis: () => {
			// 	this.dashboardService.getJobAnalysis(this.searchQuery).subscribe(data => {
			// 		this.analytics.job_analysis = data;
			// 		if (this.analytics.total_number_of_requisitions) {
			// 			this.processRequisitionStatistics(this.analytics.job_analysis.total);
			// 		}
			// 		if (this.analytics.total_published_jobs) {
			// 			this.processPublishedJobsStatistics(this.analytics.job_analysis);
			// 		}
			// 	});
			// },
			// jobPostingStats: () => {
			// 	this.dashboardService.getJobPostingStats(this.searchQuery).subscribe(data => {
			// 		this.analytics.job_posting_stats = data;
			// 		if (this.analytics.total_published_jobs) {
			// 		}
			// 	});
			// },
			// jobApplicationPercentages: () => {
			// 	this.dashboardService.getJobApplicationPercentages(this.searchQuery).subscribe(data => {
			// 		this.analytics.percentages = { ...this.analytics.percentages, ...data };
			// 	});
			// },
			totalKeywordSearch: () => {
				this.dashboardService.getTotalKeywordSearch(this.searchQuery).subscribe(data => {
					this.analytics.search = data.search;
				});
			},
			// delayedVacancies: () => {
			// 	this.dashboardService.getDelayedVacancies(this.searchQuery).subscribe(data => {
			// 		this.analytics.delayed_vacancies = data;
			// 	});
			// },
			// averageNumber: () => {
			// 	this.dashboardService.getAverageNumber(this.searchQuery).subscribe(data => {
			// 		this.analytics.applicants_by_locations = data.applicants_by_locations;
			// 		this.analytics.average_applicants_per_job_post = data.average_applicants_per_job_post;
			// 		this.analytics.average_application_ratio = data.average_application_ratio;
			// 		this.analytics.avg_cost_per_hire = data.avg_cost_per_hire;
			// 		this.analytics.avg_views_per_job_post = data.avg_views_per_job_post;
			// 		this.analytics.days_to_hire = data.days_to_hire;
			// 		this.analytics.total_job_applications = data.total_job_applications;
			// 		this.analytics.total_number_of_views = data.total_number_of_views;
			// 		this.processCountriesData(this.analytics.applicants_by_locations);
			// 		if (this.analytics.job_applications_stats && this.analytics.total_job_applications) {
			// 			this.processMonthlyDashboardData(
			// 				this.jobApplications,
			// 				this.analytics.job_applications_stats,
			// 				this.analytics.total_job_applications,
			// 			);
			// 		}
			// 		this.processAverageData(data);
			// 	});
			// },
			// jobPostCount: () => {
			// 	this.dashboardService.getJobPostCount(this.searchQuery).subscribe(data => {
			// 		this.analytics.total_number_of_balance = data.total_number_of_balance;
			// 		this.analytics.total_number_of_requisitions = data.total_number_of_requisitions;
			// 		this.analytics.total_number_of_sourcing = data.total_number_of_sourcing;
			// 		this.analytics.total_number_of_successful = data.total_number_of_successful;
			// 		this.analytics.total_number_of_transfer = data.total_number_of_transfer;
			// 		this.analytics.total_on_hold_count = data.total_on_hold_count;
			// 		this.analytics.total_published_jobs = data.total_published_jobs;
			// 		this.analytics.cancelled_job = data.cancelled_job;
			// 		if (this.analytics.job_posting_stats && this.analytics.total_published_jobs) {
			// 			this.processMonthlyDashboardData(
			// 				this.jobPosting,
			// 				this.analytics.job_posting_stats,
			// 				this.analytics.total_published_jobs,
			// 			);
			// 		}
			// 		if (this.analytics.job_analysis) {
			// 			this.processPublishedJobsStatistics(this.analytics.job_analysis);
			// 			this.processRequisitionStatistics(this.analytics.job_analysis.total);
			// 		}
			// 	});
			// },
			funnelAnalytics: () => {
				this.dashboardService.getFunnelAnalytics(this.searchQuery).subscribe(data => {
					if (!this.analytics?.percentages) {
						this.analytics.percentages = { job_application_response: data };
					} else {
						this.analytics.percentages.job_application_response = data;
					}
					this.analytics.stage_count = data.slice(1);
				});
			},
		};
		apis[name]();
	}

	ngOnDestroy(): void {
		this.isDestroyed.next(true);
		this.isDestroyed.complete();
	}
}
