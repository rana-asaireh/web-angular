import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Status } from '@shared/models/job-post-item.model';
import { OrgStructure } from '@shared/models/org-structure';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Subject } from 'rxjs';
import { OrgStructureService } from '../../org-structure/service/org-structure.service';
import { JobPostListService } from './job-post-list.service';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { JOBS_TABS } from '@shared/constants/jobs';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-job-posts-list',
	templateUrl: './job-posts-list.component.html',
	styleUrls: ['./job-posts-list.component.scss'],
})
export class JobPostsListComponent implements OnInit {
	@ViewChild('nav') ngbNav: any;
	activeTab = JOBS_TABS.BUDGETED_VACANCIES;
	posts: any[] = [];
	jobPostModalReference: NgbModalRef | null = null;
	filterSections: any[] = [];
	form: FormGroup = new FormGroup({});
	jopPostModalReference: NgbModalRef | null = null;
	reloadBudgetedVacanciesPostsSubject: Subject<void> = new Subject<void>();
	reloadJobRequisitionsPostsSubject: Subject<void> = new Subject<void>();
	reloadPublishedPostsSubject: Subject<void> = new Subject<void>();
	statusList: Status[] = [];
	userOrgStructures!: OrgStructure[];
	websiteSettings: any;
	isBudgetedVacanciesTabVisible = false;
	isPublishedJobsTabVisible = false;
	isRequisitionJobsTabVisible = false;
	isInterviewTabVisible = false;
	isSharedTabVisible = false;
	canViewSharedApplications = false;
	JOBS_TABS = JOBS_TABS;
	constructor(
		private modalService: NgbModal,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private translateService: TranslateService,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private orgStructureService: OrgStructureService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(params => {
			// if this.jopPostModalReference then do not open again, its already opened
			if (params['jop-post-popup'] && !this.jobPostModalReference) {
				this.openJobPostSubmit(params['jop-post-id']);
			}
		});

		if (
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key) ||
			this.currentUserService.isSuperAdmin()
		) {
			this.canViewSharedApplications = true;
		}

		this.jobPostListService.getStatuses().subscribe((data: any) => {
			this.statusList = data;
		});
		this.loadOrganizationStructures();
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: any) => {
			this.websiteSettings = data;
		});

		this.isBudgetedVacanciesTabVisible =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST);

		this.isPublishedJobsTabVisible =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST);

		this.isRequisitionJobsTabVisible =
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST);

		this.isInterviewTabVisible =
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) || this.currentUserService.isSuperAdmin();

		this.isSharedTabVisible =
			(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
				this.currentUserService.getUserData().user.can_receive_applicant) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW);

		this.setActiveTab();
	}

	loadOrganizationStructures(): void {
		this.orgStructureService.getCurrentUserOrgStructures().subscribe(data => {
			this.userOrgStructures = data;
		});
	}

	setActiveTab(): void {
		const currentRoute = this.router.url;
		if (currentRoute.includes(JOBS_TABS.JOB_REQUISITIONS)) {
			this.activeTab = JOBS_TABS.JOB_REQUISITIONS;
		} else if (currentRoute.includes(JOBS_TABS.PUBLISHED_JOBS) && this.isPublishedJobsTabVisible) {
			this.activeTab = JOBS_TABS.PUBLISHED_JOBS;
		} else if (currentRoute.includes(JOBS_TABS.INTERVIEWS) && this.isInterviewTabVisible) {
			this.activeTab = JOBS_TABS.INTERVIEWS;
		} else if (currentRoute.includes(JOBS_TABS.SHARED_PROFILES) && this.isSharedTabVisible) {
			this.activeTab = JOBS_TABS.SHARED_PROFILES;
		} else if (currentRoute.includes(JOBS_TABS.SHARED_OFFERS)) {
			this.activeTab = JOBS_TABS.SHARED_OFFERS;
		} else if (currentRoute.includes(JOBS_TABS.SHARED_APPLICANTS)) {
			this.activeTab = JOBS_TABS.SHARED_APPLICANTS;
		} else if (this.isBudgetedVacanciesTabVisible) {
			this.activeTab = JOBS_TABS.BUDGETED_VACANCIES;
		} else if (this.isRequisitionJobsTabVisible) {
			this.activeTab = JOBS_TABS.JOB_REQUISITIONS;
		} else {
			this.activeTab = JOBS_TABS.SHARED_APPLICANTS;
		}
	}

	openJobPostSubmit(id: string, requestJob?: boolean): void {
		this.router.navigate(['/admin/man-power-plan/edit-vacancy/', id], {
			queryParams: { requestJob: String(!!requestJob) },
		});
	}

	deleteJobPostItem(jobPostId: string): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'man_power_plan.delete_job_post_confirmation_title',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'man_power_plan.delete_job_post_confirmation_body',
		);
		modalReference.result.then(
			() => {
				this.jobPostListService.deleteJobPost(jobPostId).subscribe(() => {
					this.toastService.show(this.translateService.instant('man_power_plan.deleted_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.reloadAllTabsPosts();
				});
			},
			() => {},
		);
	}

	makeModalFullWidth(): void {
		// i have to do so, there is no way to change modal size after creating it
		const modalWindowElement = document.querySelector('.jop-post-modal')?.querySelector("[role='document']");
		modalWindowElement?.classList.add('modal-w-full');
	}

	clearRouteParameters(params: string): void {
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { [params]: undefined },
			queryParamsHandling: 'merge',
		});
	}

	reloadAllTabsPosts(): void {
		this.reloadBudgetedVacanciesPostsSubject.next(); // reload job posts in budgeted tab
		this.reloadJobRequisitionsPostsSubject.next(); // reload job posts in requisitions tab
		this.reloadPublishedPostsSubject.next(); // reload job posts in published tabs
	}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
		const params = {};
		Object.keys(this.activatedRoute.snapshot.queryParams).forEach((key: string) => {
			params[key] = null;
		});
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { ...params, 'selected-tab': tabId },
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
	}
}
