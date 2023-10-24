import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { dashboardSchema } from '@v2/search/schemas/dashboard-schema';
import { OffcanvasWrapper } from '@shared/models/offcanvas.modal';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { apiPaths } from '@shared/api-paths';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-job-analytics',
	templateUrl: './job-analytics.component.html',
	styleUrls: ['./job-analytics.component.scss'],
})
export class JobAnalyticsComponent implements OnInit {
	allData: any;
	currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	constructor(
		private router: Router,
		private dashboardV2Service: DashboardV2Service,
		private jobListService: JobPostListService,
		private currentUserService: CurrentUserService,
	) {}
	ngOnInit(): void {
		this.dashboardV2Service.prepareApi.call();

		this.dashboardV2Service.allDataObservable$.subscribe(data => {
			this.allData = data;
		});
		this.jobListService.getStatuses().subscribe((data: any) => {
			this.jobsByCountriesAndCitiesStatus.options = data.map((item: any, index: number) => {
				return {
					_id: index,
					option: item?.translations?.[this.currentLang].name,
				};
			});
			this.jobsByCountriesAndCitiesStatus = { ...this.jobsByCountriesAndCitiesStatus };
		});
	}
	dashboardSchema = dashboardSchema;
	offCanvasSchema: OffcanvasWrapper = {
		title: 'Filter',
	};
	isFilterOpen = false;
	vacancyAnalysisFilterChanged($event: any): void {
		this.dashboardV2Service.templateApi(
			apiPaths.dashboard.vacanciesCountryCity,
			{ vacancy_analysis_type: $event.event.value, vacancy_analysis_year: '2023' },
			'total_vacancies_by_country_city',
		);
	}
	formGroup = new FormGroup({});
	vacancyAnalysisCountryCity: DynamicInput = {
		key: 'vacancy_analysis_type',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'country', label: 'dashboard.country' },
				{ value: 'city', label: 'dashboard.city' },
			],
			classes: 'h-md',
		},
		answer: ['country'],
	};
	year: DynamicInput = {
		key: 'year',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
		},
	};
	applicationStatsFilter: DynamicInput = {
		key: 'sort',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'all_time', label: 'All Time' },
				{ value: 'yearly', label: 'Yearly' },
				{ value: 'quarterly', label: 'Quarterly' },
				{ value: 'custom', label: 'Custom' },
			],
			classes: 'h-md',
		},
	};
	applicationStatsYearFilter: DynamicInput = {
		key: 'application_stats_year_filter',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
		},
	};
	jobsByCountriesAndCitiesFilter: DynamicInput = {
		key: 'jobsByCountriesAndCitiesFilter',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'all_time', label: 'All Time' },
				{ value: 'yearly', label: 'Yearly' },
				{ value: 'quarterly', label: 'Quarterly' },
				{ value: 'custom', label: 'Custom' },
			],
			classes: 'h-md',
		},
	};
	// jobsByCountriesAndCitiesFilterUpdated($event):void{
	// 	this.dashboardV2Service.templateApi(apiPaths.dashboard.jobsByCountry,{jobs_by_country_from:'2023',jobs_by_country_to:'2023'	})
	// }
	jobsByCountriesAndCitiesStatus: DynamicInput = {
		key: 'sort',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			classes: 'h-md',
		},
	};
	activitiesFilter: DynamicInput = {
		key: 'activitiesFilter',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'last_24', label: 'Last 24hr' },
				{ value: 'last_48', label: 'Last 48hr' },
				{ value: 'last_week', label: 'Last Week' },
			],
			classes: 'h-md',
		},
	};
	recruitmentRecruiter: DynamicInput = {
		key: 'sort',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'dashboard.recruiter',
		config: {
			classes: 'h-md',
		},
	};
	recruitmentJobs: DynamicInput = {
		key: 'sort',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'dashboard.job',
		config: {
			classes: 'h-md',
		},
	};
	recruitmentFunnel: DynamicInput = {
		key: 'recruitment_funnel',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			classes: 'h-md',
		},
	};
	redirectTo(path: string): void {
		this.router.navigateByUrl('/admin/dashboard/' + path);
	}
	openDashboardModal(): void {
		this.dashboardV2Service.openJobApplicationsModal('bla');
	}
}
