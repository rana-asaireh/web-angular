import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FIXED_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Status } from '@shared/models/job-post-item.model';
import { OrgStructure } from '@shared/models/org-structure';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Subject } from 'rxjs';
import { OrgStructureService } from '../../org-structure/service/org-structure.service';
import { JobPostListService } from './job-post-list.service';
import { JobPostSubmitComponent } from './job-post-submit/job-post-submit.component';

@Component({
	selector: 'hyr-job-posts-list',
	templateUrl: './job-posts-list.component.html',
	styleUrls: ['./job-posts-list.component.scss'],
})
export class JobPostsListComponent implements OnInit {
	@ViewChild('nav') ngbNav: any;
	activeTab = 'budgeted_vacancies';
	posts: any[] = [];
	jobPostModalReference: NgbModalRef | null = null;
	filterSections: any[] = [];
	form: FormGroup = new FormGroup({});
	jopPostModalReference: NgbModalRef | null = null;
	reloadBudgetedVacanciesPostsSubject: Subject<void> = new Subject<void>();
	reloadJobRequisitionsPostsSubject: Subject<void> = new Subject<void>();
	reloadPublishedPostsSubject: Subject<void> = new Subject<void>();
	statusList!: Status[];
	userOrgStructures!: OrgStructure[];
	websiteSettings: any;
	isBudgetedVacanciesTabVisible = false;
	isPublishedJobsTabVisible = false;
	isInterviewTabVisible = false;
	isSharedTabVisible = false;
	isSharedOffersTabVisible = false;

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

		this.jobPostListService.getStatuses().subscribe((data: any) => {
			this.statusList = data;
		});
		this.loadOrganizationStructures();
		this.websiteSettingsService.getWebsiteSettings().subscribe((data: any) => {
			this.websiteSettings = data;
		});

		this.isBudgetedVacanciesTabVisible =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin();

		this.isPublishedJobsTabVisible =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin();

		this.isInterviewTabVisible =
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) || this.currentUserService.isSuperAdmin();

		this.isSharedTabVisible =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.isSuperAdmin();

		this.isSharedOffersTabVisible =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin();

		this.setActiveTab();
	}

	loadOrganizationStructures(): void {
		this.orgStructureService.getCurrentUserOrgStructures().subscribe(data => {
			this.userOrgStructures = data;
		});
	}

	setActiveTab(): void {
		const currentRoute = this.router.url;
		if (currentRoute.includes('job_requisitions')) {
			this.activeTab = 'job_requisitions';
		} else if (currentRoute.includes('published_jobs') && this.isPublishedJobsTabVisible) {
			this.activeTab = 'published_jobs';
		} else if (currentRoute.includes('interviews') && this.isInterviewTabVisible) {
			this.activeTab = 'interviews';
		} else if (currentRoute.includes('shared') && this.isSharedTabVisible) {
			this.activeTab = 'shared';
		} else if (currentRoute.includes('shared_offers') && this.isSharedOffersTabVisible) {
			this.activeTab = 'shared_offers';
		} else if (this.isBudgetedVacanciesTabVisible) {
			this.activeTab = 'budgeted_vacancies';
		} else {
			this.activeTab = 'job_requisitions';
		}
	}

	openJobPostSubmit(id: string, isEdit?: boolean, requestJob?: boolean): void {
		console.log(requestJob);
		this.router.navigate(['/admin/man-power-plan/edit-vacancy/', id], {
			queryParams: { requestJob: String(!!requestJob) },
		});

		// TODO:: implement and test is request
		// this.jobPostModalReference = this.modalService.open(JobPostSubmitComponent, {
		// 	size: 'xl',
		// 	windowClass: 'jop-post-modal',
		// });
		// this.router.navigate([], {
		// 	relativeTo: this.activatedRoute,
		// 	queryParams: { 'jop-post-popup': true, 'jop-post-id': id },
		// 	queryParamsHandling: 'merge',
		// });
		// // here we need to listen when full details clicked
		// this.jobPostModalReference.componentInstance.fullDetailsOpened.subscribe(() => {
		// 	this.makeModalFullWidth();
		// });
		//
		// this.jobPostModalReference.componentInstance.id = id;
		// if (isEdit) {
		// 	this.jobPostModalReference.componentInstance.isEdit = true;
		// 	this.jobPostModalReference.componentInstance.requestJob = requestJob;
		// }
		//
		// if (id) {
		// 	this.jobPostModalReference.shown.subscribe(() => {
		// 		this.makeModalFullWidth();
		// 	});
		// }
		//
		// this.jobPostModalReference.result.then(
		// 	() => {
		// 		this.reloadAllTabsPosts();
		// 		// clear rout parmas, as the popup is no longer open
		// 		this.clearRouteParameters('jop-post-popup');
		// 		this.clearRouteParameters('jop-post-id');
		// 	},
		// 	() => {
		// 		// clear rout parmas, as the popup is no longer open
		// 		this.clearRouteParameters('jop-post-id');
		// 		this.clearRouteParameters('jop-post-popup');
		// 	},
		// );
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
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { 'selected-tab': tabId },
			queryParamsHandling: 'merge',
		});
	}
}
