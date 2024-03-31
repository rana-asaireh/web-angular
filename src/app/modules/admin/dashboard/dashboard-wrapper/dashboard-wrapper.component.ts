import { Component, OnDestroy, OnInit } from '@angular/core';
import { DashboardService } from '../service/dashboard.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { AnalyticsDetailsModalComponent } from '@shared/components/analytics/analytics-details-modal/analytics-details-modal.component';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { HIDDEN_FIELDS, getPaginationInitials } from '@shared/constants/general';
import { Subject } from 'rxjs';
import { DashboardDataModel, MonthlyDashboard, MonthlyData } from '@shared/models/dashboard-data.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-dashboard-wrapper',
	templateUrl: './dashboard-wrapper.component.html',
	styleUrls: ['./dashboard-wrapper.component.scss'],
})
export class DashboardWrapperComponent implements OnInit, OnDestroy {
	specialtyLevel = {
		key: 'specialty_level',
		placeholder: '',
		label: 'internal_database.specialty_level',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.SPECIALTY_LEVEL,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		validations: {
			exists: false,
		},
		options: [],
	};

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
	modal!: NgbModalRef;
	pagination = getPaginationInitials();
	userPermissions: { [key: string]: boolean } = {};
	ADMIN_ROLES = ADMIN_ROLES;

	constructor(
		private currentUserService: CurrentUserService,
		private dashboardService: DashboardService,
		public websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.userPermissions = this.currentUserService.getUserDashboardPermissions();
		this.getAdvancedFiltersData();
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.defaultCurrency = this.websiteSettings.default_currency;
	}

	getAdvancedFiltersData($event: any = ''): void {
		this.searchQuery = $event;
		this.resetAnalytics();
		this.loadApi('getJobApplicationData');
		this.loadApi('getJobPostData');
		this.loadApi('totalKeywordSearch');
		this.loadApi('funnelAnalytics');
		this.loadApi('stageCount');
	}

	initializeJobPostingAndJobApplication(): void {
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
		this.countriesData = data?.buckets?.map((bucket: any) => {
			if (bucket.value?.buckets[0]?.key) {
				return [bucket.value?.buckets[0]?.key.toLowerCase(), bucket.doc_count];
			}
			return [];
		});
	}

	processMonthlyDashboardData(monthlyDashboard: MonthlyDashboard[], data: MonthlyData[], total: number): void {
		monthlyDashboard.map((item: MonthlyDashboard) => {
			item.value = data
				.filter((value: any) => {
					return item.id === +value.key_as_string.slice(0, 2);
				})
				?.reduce((summation, currentValue) => {
					return summation + currentValue.doc_count;
				}, 0);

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
							label: 'dashboard.expired_jobs_v1',
						},
						{
							value: data.on_hold_count,
							label: 'dashboard.jobs_on_hold_v1',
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
							label: 'dashboard.expired_jobs_v1',
						},
						{
							value: data.hired.on_hold_count,
							label: 'dashboard.jobs_on_hold_v1',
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
							label: 'dashboard.expired_jobs_v1',
						},
						{
							value: data.non_hired.on_hold_count,
							label: 'dashboard.jobs_on_hold_v1',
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
							this.jobApplications,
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
					};
					this.processCountriesData(this.analytics.percentages?.applications?.applicants_by_locations);
					if (this.analytics.total_job_applications && this.analytics.job_applications_stats) {
						this.processMonthlyDashboardData(
							this.jobApplications,
							this.analytics.job_applications_stats,
							this.analytics.total_job_applications,
						);
					}
				});
			},
			totalKeywordSearch: () => {
				this.dashboardService.getTotalKeywordSearch(this.searchQuery).subscribe(data => {
					this.analytics.search = data.search;
				});
			},
			funnelAnalytics: () => {
				this.dashboardService.getFunnelAnalytics(this.searchQuery).subscribe(data => {
					this.analytics.funnelAnalyticsStages = data;
				});
			},
			stageCount: () => {
				const urlParamaters = this.dashboardService.generateQueryString(this.formGroup);
				urlParamaters.set('stage_template', this.formGroup.value.application_stage_template || '');
				this.dashboardService.getFunnelAnalytics(urlParamaters.toString()).subscribe(data => {
					this.analytics.stage_count = data.slice(1);
				});
			},
		};
		apis[name]();
	}

	openRjectedOffersModal(): void {
		this.modal = this.dashboardService.openRejectedOffersModal();
		this.modal.componentInstance.pagination = this.pagination;
		this.modal.componentInstance.dashboardFilterQueryString = this.searchQuery;
		this.modal.componentInstance.isShowSearchInput = false;
		this.loadRejectedOffers({ page: 1 });
		this.modal.componentInstance.searchButtonClicked.subscribe(
			({
				job_title,
				rejection_date_from,
				rejection_date_to,
				page,
				active,
			}: {
				job_title: string;
				rejection_date_from: { [key in string]: number };
				rejection_date_to: { [key in string]: number };
				page: number;
				active: boolean;
			}) => {
				const params = {
					job_title,
					page,
					active,
					...(rejection_date_from?.day && {
						rejection_date_from: yearMonthDay(rejection_date_from),
					}),
					...(rejection_date_to?.day && { rejection_date_to: yearMonthDay(rejection_date_to) }),
				};
				this.loadRejectedOffers(objectWithoutNullableDataV2(params));
			},
		);
	}

	loadRejectedOffers(params: { page?: number; job_title?: string }): void {
		this.modal.componentInstance.loading = true;
		this.dashboardService
			.getRejectedOffersData({ params, dashboardFilterQueryString: this.searchQuery })
			.subscribe(data => {
				if (this.modal) {
					this.modal.componentInstance.rows = this.dashboardService.mapRejectedOffersToDashboardColumns(data);
					this.modal.componentInstance.loading = false;
					this.pagination.page = params.page || 1;
					this.pagination.collectionSize = data.totalDocs;
					this.pagination.pageSize = 10;
				}
			});
	}

	ngOnDestroy(): void {
		this.isDestroyed.next(true);
		this.isDestroyed.complete();
	}
}
