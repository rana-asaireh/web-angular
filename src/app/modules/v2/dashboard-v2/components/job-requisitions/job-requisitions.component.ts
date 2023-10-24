import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { apiPaths } from '@shared/api-paths';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Hit } from '@shared/models/elastic.model';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';

@Component({
	selector: 'hyr-job-requisitions',
	templateUrl: './job-requisitions.component.html',
	styleUrls: ['./job-requisitions.component.scss'],
})
export class JobRequisitionsComponent implements OnInit, OnDestroy {
	year: DynamicInput = {
		key: 'year',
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
	selectedJobsType: DynamicInput = {
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		key: 'selectedJobsType',
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: false,
			values: [
				{ value: 'all_jobs', label: 'dashboard.all_jobs' },
				{ value: 'single_jobs', label: 'dashboard.single_jobs' },
			],
		},
		answer: ['all_jobs'],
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

	constructor(
		public mainNavService: MainNavMenuService,
		private dashboardV2Service: DashboardV2Service,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.mainNavService.hideSlider = true;
		this.dashboardV2Service.prepareApi.callJobRequisitionsApis();
		this.dashboardV2Service.allDataObservable$.subscribe((data: any) => {
			this.allData = data;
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
			this.selectedSingleJobs = {
				...this.selectedSingleJobs,
				options: data?.jobPostSearch?.hits?.hits?.map((hit: Hit) => {
					return {
						_id: hit._id,
						option: hit._source.basic_details?.title,
					};
				}),
			};

			this.paginationService.setPagination(
				this.paginationService.pagination.page,
				data.requisitionCalculation?.data.totalDocs,
				data.requisitionCalculation?.data.limit,
			);
		});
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

	changePage(page: number): void {
		this.requisitionCalculationِApiCall({ params: { ...(page && { page }) } });
	}

	ngOnDestroy(): void {
		this.mainNavService.hideSlider = false;
	}
}
