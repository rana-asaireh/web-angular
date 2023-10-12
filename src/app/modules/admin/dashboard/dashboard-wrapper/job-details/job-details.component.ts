import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DashboardModalComponent } from '@v2/dashboard-v2/components/shared-analytics/dashboard-modal/dashboard-modal.component';
import { getPaginationInitials } from '@shared/constants/general';
import { DASHBOARD_JOB_STATUS } from '@shared/constants/jobs';
import { LANGUAGE } from '@shared/constants/website-settings';
import { DashboardDataModel } from '@shared/models/dashboard-data.model';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { ElasticResponse, Hit } from '@shared/models/elastic.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DashboardService } from '../../service/dashboard.service';
import { apiPaths } from '@shared/api-paths';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';

@Component({
	selector: 'hyr-job-details',
	templateUrl: './job-details.component.html',
	styleUrls: ['./job-details.component.scss'],
})
export class JobDetailsComponent implements OnInit {
	@Input() analytics!: DashboardDataModel;
	@Input() dashboardFormGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;
	DASHBOARD_JOB_STATUS = DASHBOARD_JOB_STATUS;
	modal!: NgbModalRef;
	pagination = getPaginationInitials();
	currentLang!: string;

	constructor(
		private modalReferance: NgbModal,
		private dashboardService: DashboardService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.loadLanguage();
	}

	loadLanguage(): void {
		this.currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
	}

	openModal(status: string): void {
		if (status === DASHBOARD_JOB_STATUS.TRANSFER) {
			this.openApplicationsModal();
			return;
		}
		this.modal = this.modalReferance.open(DashboardModalComponent, { size: 'xl', centered: true });
		this.modal.componentInstance.title = 'dashboard.' + status + '_jobs';
		this.modal.componentInstance.searchLabel = 'dashboard.search_by_job_title_v2';
		this.modal.componentInstance.columns = [
			{
				header: 'dashboard.job_number',
				key: 'job_number',
			},
			{
				header: 'dashboard.job_title',
				key: 'job_title',
			},
			{
				header: 'dashboard.country_v2',
				key: 'country',
			},
			{
				header: 'dashboard.city',
				key: 'city',
			},
			{
				header: 'dashboard.org_structure',
				key: 'org_structure',
			},
			{
				header: 'dashboard.number_of_vacancies',
				key: 'number_of_vacancies',
			},
			...(DASHBOARD_JOB_STATUS.PUBLISHED_ACTIVE === status
				? [
						{
							header: 'dashboard.number_of_open_vacancies',
							key: 'number_of_open_vacancies',
						},
				  ]
				: []),

			{
				header: 'dashboard.salary_range',
				key: 'salary_range',
			},
			{
				header: 'dashboard.job_details',
				key: 'job_details',
			},
		];
		this.modal.componentInstance.pagination = this.pagination;
		this.modal.componentInstance.path = apiPaths.dashboard.exportJobPostDetailsToExcel.replace('{status}', status);
		this.modal.componentInstance.paramInput = { searchInput: 'name' };
		this.modal.componentInstance.dashboardFilterQueryString = this.dashboardService
			.generateQueryString(this.dashboardFormGroup)
			.toString();
		this.loadJobsDetails(status);
		this.modal.componentInstance.pageChanged.subscribe((event: [number, string]) => {
			const [page, name] = event;
			this.loadJobsDetails(status, { page, name });
		});
		this.modal.componentInstance.searchChanged.subscribe((search: string) => {
			this.loadJobsDetails(status, { page: 1, name: search });
		});
	}

	/**
	 * Opens the Job applications modal and shows the internal job applications
	 * This case is only when clicking on the Transfer card
	 */
	openApplicationsModal(): void {
		this.modal = this.dashboardService.openJobApplicationsModal('dashboard.transfer_applications');
		this.modal.componentInstance.pagination = this.pagination;
		this.modal.componentInstance.path = apiPaths.dashboard.exportApplicationsDetailsToExcel;
		this.modal.componentInstance.paramInput = { internal: true, searchInput: 'email' };

		this.modal.componentInstance.dashboardFilterQueryString = this.dashboardService
			.generateQueryString(this.dashboardFormGroup)
			.toString();
		this.loadApplications({ internal: true });
		this.modal.componentInstance.dashboardFilterQueryString = this.dashboardService
			.generateQueryString(this.dashboardFormGroup)
			.toString();
		this.modal.componentInstance.pageChanged.subscribe((event: [number, string]) => {
			this.loadApplications({ page: event?.[0] || 1, email: event?.[1] || '', internal: true });
		});
		this.modal.componentInstance.searchChanged.subscribe((search: string) => {
			this.loadApplications({ page: 1, email: search, internal: true });
		});
	}

	loadApplications(params: { stage?: string; page?: number; email?: string; internal: boolean }): void {
		const dashboardFilterQueryString = this.dashboardService.generateQueryString(this.dashboardFormGroup);
		this.modal.componentInstance.loading = true;
		this.dashboardService
			.getApplicationsDetails(objectWithoutNullableDataV2(params), dashboardFilterQueryString.toString())
			.subscribe((data: ElasticResponse) => {
				if (this.modal) {
					this.modal.componentInstance.rows = this.dashboardService.mapApplicationsToDashboardColumns(data);
					this.modal.componentInstance.loading = false;
					this.pagination.page = params.page || 1;
					this.pagination.collectionSize = data.hits.total.value;
					this.pagination.pageSize = 10;
				}
			});
	}

	loadJobsDetails(status: string, params: { page?: number; name?: string } = {}): void {
		const dashboardFilterQueryString = this.dashboardService.generateQueryString(this.dashboardFormGroup);
		this.modal.componentInstance.loading = true;
		this.dashboardService
			.getJobsDetails(status, objectWithoutNullableDataV2(params), dashboardFilterQueryString.toString())
			.subscribe((elastic: ElasticResponse) => {
				if (this.modal) {
					this.modal.componentInstance.rows = elastic.hits.hits.map((data: Hit) => {
						const numberOfVacancies = data._source.basic_details.number_of_vacancies;

						return {
							job_number: data._source.job_post_number,
							job_title: data._source.basic_details.title,
							country:
								data._source.extra_details?.job_country?.translations?.[this.currentLang]?.job_post,
							city: data._source.extra_details?.job_city
								?.map((city: DropdownItem) => city.translations?.[this.currentLang]?.job_post)
								?.join(','),
							org_structure: data._source.basic_details.org_structure?.name,
							number_of_vacancies: numberOfVacancies,
							number_of_open_vacancies: Math.max(0, numberOfVacancies - data._source.closed_vacancies),
							salary_range:
								data._source.extra_details?.expected_monthly_salary_from !== undefined
									? data._source.extra_details?.expected_monthly_salary_from +
									  ' - ' +
									  data._source.extra_details?.expected_monthly_salary_to
									: '',
							job_details: {
								isButton: true,
								icon: 'visibility',
								clicked: () => {
									window.open(`/jobs/details/${data._id}`);
								},
							},
						};
					});
					this.modal.componentInstance.loading = false;

					this.pagination.page = params?.page || 1;
					this.pagination.collectionSize = elastic?.hits?.total?.value;
					this.pagination.pageSize = 10;
				}
			});
	}
}
