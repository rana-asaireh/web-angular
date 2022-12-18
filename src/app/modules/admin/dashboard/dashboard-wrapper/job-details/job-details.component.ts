import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DashboardModalComponent } from '@shared/components/dashboard-modal/dashboard-modal.component';
import { getPaginationInitials } from '@shared/constants/general';
import { DASHBOARD_JOB_STATUS } from '@shared/constants/jobs';
import { ApplicationDetails, ApplicationDetailsList, DashboardDataModel } from '@shared/models/dashboard-data.model';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { JobPost, JobPostList } from '@shared/models/job-post-item.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { AgePipe } from '@shared/pipes/age.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DashboardService } from '../../service/dashboard.service';

@Component({
	selector: 'hyr-job-details',
	templateUrl: './job-details.component.html',
	styleUrls: ['./job-details.component.scss'],
})
export class JobDetailsComponent implements OnInit {
	@Input() analytics!: DashboardDataModel;
	@Input() dashboardFormGroup!: FormGroup;
	DASHBOARD_JOB_STATUS = DASHBOARD_JOB_STATUS;
	modal?: NgbModalRef;
	pagination = getPaginationInitials();
	websiteSettings!: WebsiteSettings;

	constructor(
		private modalRefrance: NgbModal,
		private dashboardService: DashboardService,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private agePipe: AgePipe,
	) {}

	ngOnInit(): void {
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.websiteSettings = websiteSettings;
		});
	}

	openModal(status: string): void {
		if (status === DASHBOARD_JOB_STATUS.TRANSFER) {
			this.openApplicationsModal();
			return;
		}
		this.modal = this.modalRefrance.open(DashboardModalComponent, { size: 'xl', centered: true });
		this.modal.componentInstance.title = 'dashboard.' + status + '_jobs';
		this.modal.componentInstance.searchLabel = 'dashboard.search_by_job_title';
		this.modal.componentInstance.columns = [
			'dashboard.job_number',
			'dashboard.job_title',
			'dashboard.country',
			'dashboard.city',
			'dashboard.org_structure',
			'dashboard.number_of_vacancies',
			'dashboard.salary_range',
			'dashboard.job_details',
		];
		this.modal.componentInstance.pagination = this.pagination;
		this.loadJobsDetails(status);
		this.modal.componentInstance.pageChanged.subscribe((page: number) => {
			this.loadJobsDetails(status, { page });
		});
		this.modal.componentInstance.searchChanged.subscribe((search: string) => {
			this.loadJobsDetails(status, { page: 1, name: search });
		});
	}

	openApplicationsModal(): void {
		this.modal = this.dashboardService.openJobApplicationsModal('dashboard.transfer_applications');
		this.modal.componentInstance.pagination = this.pagination;
		this.loadApplications({ internal: true });
		this.modal.componentInstance.pageChanged.subscribe((page: number) => {
			this.loadApplications({ page, internal: true });
		});
		this.modal.componentInstance.searchChanged.subscribe((search: string) => {
			this.loadApplications({ page: 1, email: search, internal: true });
		});
	}

	loadApplications(params: { stage?: string; page?: number; email?: string; internal: boolean }): void {
		const dashboardFilterQueryString = this.dashboardService.generateQueryString(this.dashboardFormGroup);
		this.dashboardService
			.getApplicationsDetails(params, dashboardFilterQueryString.toString())
			.subscribe((data: ApplicationDetailsList) => {
				if (this.modal) {
					const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || 'EN';
					this.modal.componentInstance.rows = data.docs.map((applicant: ApplicationDetails) => {
						return [
							applicant.jobseeker.job_seeker_sequential_id,
							applicant.jobseeker.full_name,
							applicant.jobseeker.email,
							applicant.jobseeker.years_of_experience,
							applicant.nationality?.[currentLang]?.job_post,
							applicant.gender?.[currentLang]?.job_post,
							applicant.jobseeker.date_of_birth
								? this.agePipe.transform(applicant.jobseeker.date_of_birth + '')
								: '',
							applicant.jobseeker.mobile_number,
							applicant.highest_education?.[currentLang]?.job_post,
							applicant.job_title,
							{
								isButton: true,
								icon: 'visibility',
								clicked: () => {
									window.open(
										`/admin/talent-acquisition/candidate-search/profile/${applicant.jobseeker._id}`,
									);
								},
							},
						];
					});
					this.pagination.page = data.page;
					this.pagination.collectionSize = data.totalDocs;
					this.pagination.pageSize = data.limit;
				}
			});
	}

	loadJobsDetails(status: string, params: { page?: number; name?: string } = {}): void {
		const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || 'EN';
		const dashboardFilterQueryString = this.dashboardService.generateQueryString(this.dashboardFormGroup);
		this.dashboardService
			.getJobsDetails(status, params, dashboardFilterQueryString.toString())
			.subscribe((data: JobPostList) => {
				if (this.modal) {
					this.modal.componentInstance.rows = data.docs.map((jobPost: JobPost) => {
						return [
							jobPost.job_post_number,
							jobPost.basic_details.title,
							jobPost.extra_details?.job_country?.translations?.[currentLang]?.job_post,
							jobPost.extra_details?.job_city
								?.map((city: DropdownItem) => city.translations?.[currentLang]?.job_post)
								?.join(','),
							jobPost.basic_details.org_structure?.name,
							jobPost.basic_details.number_of_vacancies,
							jobPost.extra_details?.expected_monthly_salary_from !== undefined
								? jobPost.extra_details?.expected_monthly_salary_from +
								  ' - ' +
								  jobPost.extra_details?.expected_monthly_salary_to
								: '',
							{
								isButton: true,
								icon: 'visibility',
								clicked: () => {
									window.open(`/admin/man-power-plan/details;jobPostId=${jobPost._id}`);
								},
							},
						];
					});
					this.pagination.page = data.page;
					this.pagination.collectionSize = data.totalDocs;
					this.pagination.pageSize = data.limit;
				}
			});
	}
}
