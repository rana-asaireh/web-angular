import { Component, OnDestroy, OnInit } from '@angular/core';
import { DashboardService } from '../service/dashboard.service';
import { DashboardDataModel } from '@shared/models/dashboard-data.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DecimalPipe } from '@angular/common';
import { AnalyticsDetailsModalComponent } from '@shared/components/analytics/analytics-details-modal/analytics-details-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { HIDDEN_FIELDS, NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { map, Observable, Subject, takeUntil } from 'rxjs';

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
	jobPosting = [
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
	jobApplications: any;
	defaultCurrency = '';
	daysToHire = '';
	decimalPipe = new DecimalPipe('en-Us');
	searchQuery = '';
	hiddenFields = HIDDEN_FIELDS;
	formGroup = new FormGroup({});
	websiteSettings!: WebsiteSettings;
	isDestroyed = new Subject();
	apisToFire: Observable<any>[] = [];

	constructor(
		private dashboardService: DashboardService,
		public websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
	) {
		this.apisToFire = [
			this.dashboardService.getJobApplicationsStats(this.searchQuery),
			this.dashboardService.getJobPostingStats(this.searchQuery),
			this.dashboardService.getJobPostCount(this.searchQuery),
			this.dashboardService.getJobApplicationPercentages(this.searchQuery),
			this.dashboardService.getTotalKeywordSearch(this.searchQuery),
			this.dashboardService.getDelayedVacancies(this.searchQuery),
			this.dashboardService.getAverageNumber(this.searchQuery),
			this.dashboardService.getStagesCount({ stage_template: '' }, this.searchQuery).pipe(
				map((data: any) => {
					return { stage_count: data };
				}),
			),
		];
	}

	ngOnInit(): void {
		this.getAdvancedFiltersData();
		this.getWebsiteSettings();
		this.jobApplications = JSON.parse(JSON.stringify(this.jobPosting));
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.defaultCurrency = settings.default_currency;
			this.websiteSettings = settings;
		});
	}

	getAdvancedFiltersData($event: any = ''): void {
		this.searchQuery = $event;
		this.dashboardService
			.getAdvancedFiltersData($event)
			.pipe(takeUntil(this.isDestroyed))
			.subscribe((data: any) => {
				this.analytics = data;
				this.daysToHire = !isNaN(Number(this.analytics.days_to_hire))
					? this.decimalPipe.transform(this.analytics.days_to_hire, NUMBER_ROUND_2_DIGITS) || ''
					: this.analytics.days_to_hire;
				this.processAnalytics();
			});
		// this.apisToFire.forEach((api : Observable<any>) =>{
		// 	api.subscribe((data: any) =>{
		// 		this.analytics={ ...this.analytics,...data}
		// 		if(this.analytics?.days_to_hire)
		// 		this.daysToHire = !isNaN(Number(this.analytics.days_to_hire))
		// 			? this.decimalPipe.transform(this.analytics.days_to_hire, NUMBER_ROUND_2_DIGITS) || ''
		// 			: this.analytics.days_to_hire;

		// 	})
		// })
	}

	processAnalytics(): void {
		// process data
		if (this.analytics.job_posting_stats) {
			this.processJobPostingData(this.analytics.job_posting_stats);
		}
		if (this.analytics.job_applications_stats) {
			this.processJobApplicationsData(this.analytics.job_applications_stats);
		}
		if (this.analytics.applicants_by_locations.length) {
			this.countriesData = this.analytics.applicants_by_locations.map((country: any) => {
				if (country.country) {
					return [country?.country.toLowerCase(), country.count];
				}
				return [];
			});
		}
		this.averageApplicationRatio =
			this.analytics.average_application_ratio && this.analytics.average_application_ratio !== 'N/A'
				? String((parseFloat(String(this.analytics.average_application_ratio)) * 100).toFixed(2))
				: 'N/A';
		this.averageApplicantsPerJobPost =
			this.analytics.average_applicants_per_job_post && this.analytics.average_applicants_per_job_post !== 'N/A'
				? Number(this.analytics.average_applicants_per_job_post).toFixed(2)
				: 'N/A';
		this.averageViewsPerJobPost =
			this.analytics.avg_views_per_job_post && this.analytics.avg_views_per_job_post !== 'N/A'
				? Number(this.analytics.avg_views_per_job_post).toFixed(2)
				: 'N/A';
		this.averageCostPerHire =
			this.analytics.avg_cost_per_hire && this.analytics.avg_cost_per_hire !== 'N/A'
				? this.defaultCurrency + ' ' + Number(this.analytics.avg_cost_per_hire).toFixed(2)
				: 'N/A';
		this.processRequisitionStatistics(this.analytics.job_analysis.total);
		this.processPublishedJobsStatistics(this.analytics.job_analysis);
	}

	processJobPostingData(data: any): void {
		this.jobPosting.map((item: any) => {
			item.value =
				data.find((value: any) => {
					return item.id === value._id.month;
				})?.count || 0;

			// convert the value to percentage
			const percentage = (Number(item.value) / Number(this.analytics.total_published_jobs)) * 100;
			item.percentage = isNaN(percentage) ? 0 : percentage;
		});
	}

	processJobApplicationsData(data: any): void {
		this.jobApplications.map((item: any) => {
			item.value =
				data.find((value: any) => {
					return item.id === value._id.month;
				})?.count || 0;

			// convert the value to percentage
			const percentage = (Number(item.value) / Number(this.analytics.total_job_applications)) * 100;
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
	ngOnDestroy(): void {
		this.isDestroyed.next(true);
		this.isDestroyed.complete();
	}
}
