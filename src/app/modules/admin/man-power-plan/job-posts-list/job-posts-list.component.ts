import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobPostSubmitComponent } from './job-post-submit/job-post-submit.component';
import { JobPostListService } from './job-post-list.service';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { PAGINATION_INITIALS } from 'src/app/shared/constants';

@Component({
	selector: 'hyr-job-posts-list',
	templateUrl: './job-posts-list.component.html',
	styleUrls: ['./job-posts-list.component.scss'],
})
export class JobPostsListComponent implements OnInit {
	@ViewChild('nav') ngbNav: any;
	activeTab = 'budgeted_vacancies';
	posts: any[] = [];
	jopPostModalReference: NgbModalRef | null = null;
	jobPosts: any;
	pagination: Pagination = PAGINATION_INITIALS;

	constructor(
		private modalService: NgbModal,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(params => {
			// if this.jopPostModalReference then do not open again, its already opened
			if (params['jop-post-popup'] && !this.jopPostModalReference) {
				this.openJobPostSubmit();
			}
		});
		this.loadPosts();
	}

	loadPosts(): void {
		this.jobPostListService.getJobPosts({ page: this.pagination.page }).subscribe(
			(data: any) => {
				this.jobPosts = data.docs;
				this.setPagination(data.page, data.totalDocs, data.limit);
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	openJobPostSubmit(): void {
		this.jopPostModalReference = this.modalService.open(JobPostSubmitComponent, { size: 'xl' });
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { 'jop-post-popup': true },
			queryParamsHandling: 'merge',
		});
		// here we need to listen when full details clicked, so we close the old popup with xl size, and reopen it with full size and isFullDetails = true
		this.jopPostModalReference.componentInstance.fullDetailsOpened.subscribe((formData: any) => {
			// save already entered form data to show them in the FullDetails mode
			this.jopPostModalReference?.close();
			this.jopPostModalReference = this.modalService.open(JobPostSubmitComponent, { size: 'w-full' });
			this.jopPostModalReference.componentInstance.isFullDetails = true;

			this.jopPostModalReference.shown.subscribe(() => {
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { 'jop-post-full-details': true },
					queryParamsHandling: 'merge',
				});
				if (this.jopPostModalReference) {
					this.jopPostModalReference.componentInstance.formInitialValue = formData;
				}
			});
			this.jopPostModalReference.result.then(
				() => {
					this.loadPosts();
					// clear rout parmas, as the popup is no longer open
					this.router.navigate([], {
						relativeTo: this.activatedRoute,
						queryParams: { 'jop-post-full-details': undefined },
						queryParamsHandling: 'merge',
					});
				},
				() => {
					// clear rout parmas, as the popup is no longer open
					this.router.navigate([], {
						relativeTo: this.activatedRoute,
						queryParams: { 'jop-post-full-details': undefined },
						queryParamsHandling: 'merge',
					});
				},
			);
		});
		this.jopPostModalReference.result.then(
			() => {
				this.loadPosts();
				// clear rout parmas, as the popup is no longer open
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { 'jop-post-popup': undefined },
					queryParamsHandling: 'merge',
				});
			},
			() => {
				// clear rout parmas, as the popup is no longer open
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { 'jop-post-popup': undefined },
					queryParamsHandling: 'merge',
				});
			},
		);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = PAGINATION_INITIALS;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadPosts();
	}
}
