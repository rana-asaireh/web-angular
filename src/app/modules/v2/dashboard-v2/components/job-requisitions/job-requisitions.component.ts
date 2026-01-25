import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { apiPaths } from '@shared/api-paths';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { Subscription } from 'rxjs';
import { JOB_REQUISITION_TIME_TYPES } from '@shared/constants/dashboard';

@Component({
	selector: 'hyr-job-requisitions',
	templateUrl: './job-requisitions.component.html',
	styleUrls: ['./job-requisitions.component.scss'],
})
export class JobRequisitionsComponent implements OnInit, OnDestroy {
	year: DynamicInput = {
		key: 'year',
		placeholder: 'dashboard.year',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: {
			exists: false,
		},
		config: {
			hideTopLabel: true,
			isSearchable: false,
		},
	};
	selectedJobsType: DynamicInput = {
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		key: 'selectedJobsType',
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: false,
			values: [
				{ value: JOB_REQUISITION_TIME_TYPES.ALL_JOBS, label: 'dashboard.all_jobs' },
				{ value: JOB_REQUISITION_TIME_TYPES.SINGLE_JOBS, label: 'dashboard.single_jobs' },
			],
		},
		answer: [JOB_REQUISITION_TIME_TYPES.ALL_JOBS],
		validations: { exists: true },
	};
	selectedSingleJobs: DynamicInput = {
		key: 'selectedSingleJobs',
		placeholder: '',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: {
			exists: false,
		},
		config: {
			hideTopLabel: true,
		},
	};
	formGroup = new FormGroup({});
	allData: any;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	requisitionCalculationData: any = {};
	apisUrl = {
		budgetedVacancies: apiPaths.dashboard.jobRequisitions.budgetedVacancies,
		vacancieStats: apiPaths.dashboard.jobRequisitions.vacancieStats,
		requisitionCalculation: apiPaths.dashboard.jobRequisitions.requisitionCalculation,
	};
	currentLang = '';
	allDataSubscription: Subscription | undefined;
	userPermissions: { [key: string]: boolean } = {};
	ADMIN_ROLES = ADMIN_ROLES;
	JOB_REQUISITION_TIME_TYPES = JOB_REQUISITION_TIME_TYPES;
	constructor(
		public mainNavService: MainNavMenuService,
		private dashboardV2Service: DashboardV2Service,
		public paginationService: PaginationService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.mainNavService.hideSlider = true;
		this.userPermissions = this.currentUserService.getUserDashboardPermissions();
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.dashboardV2Service.prepareApi.callJobRequisitionsApis();
		this.allDataSubscription = this.dashboardV2Service.allDataObservable$.subscribe((data: any) => {
			this.allData = data;
			if (this.allData?.years_dropdown && !this.year?.options?.length) {
				const yearsOptions =
					data?.years_dropdown?.map((year: string) => {
						return {
							_id: year,
							option: year,
						};
					}) || [];
				this.year = {
					...this.year,
					options: [...yearsOptions],
				};
			}

			this.paginationService.setPagination(
				this.paginationService.pagination.page,
				data.requisitionCalculation?.data.totalDocs,
				data.requisitionCalculation?.data.limit,
			);
		});
		this.getJobsTitlesList();
	}

	yearChanged(event: any, apiUrl: string): void {
		const year = event.event.id;
		this.dashboardV2Service.templateApi(apiUrl, {
			...(year && { year }),
		});
	}

	selectedSingleJobsChange(event: any): void {
		const job_post = event.event.id;
		this.requisitionCalculationِApiCall({ params: { ...(job_post && { job_post }) } });
	}

	requisitionCalculationِApiCall({ params }: { params: any }) {
		this.dashboardV2Service.templateApi(this.apisUrl.requisitionCalculation, params, 'requisitionCalculation');
	}

	getJobsTitlesList(event?: { data: { term: string } }): void {
		this.dashboardV2Service
			.getJobstitles({
				term: event?.data?.term || '',
				has_closed_vacancies: true,
				has_recruiters: true,
			})
			.subscribe(data => {
				this.selectedSingleJobs = {
					...this.selectedSingleJobs,
					options: data.docs?.map(item => {
						return {
							_id: item._id,
							option: item?.translations?.[this.currentLang]?.title || item?.basic_details?.title,
						};
					}),
				};
			});
	}

	changePage(page: number): void {
		this.requisitionCalculationِApiCall({ params: { ...(page && { page }) } });
	}

	ngOnDestroy(): void {
		this.mainNavService.hideSlider = false;
		this.dashboardV2Service.destroyApiCall();
		this.allDataSubscription?.unsubscribe();
	}
	selectedJobsTypeUpdated({ selectedJobsType }: { selectedJobsType: string }) {
		if (this.formGroup.value.selectedSingleJobs && selectedJobsType === JOB_REQUISITION_TIME_TYPES.ALL_JOBS) {
			this.requisitionCalculationِApiCall({ params: {} });
		}
	}
}
