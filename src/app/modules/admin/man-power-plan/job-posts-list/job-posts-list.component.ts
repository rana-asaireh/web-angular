import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobPostSubmitComponent } from './job-post-submit/job-post-submit.component';
import { JobPostsService } from './service/job-posts.service';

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
	jobPosts: any[] = [];

	constructor(
		private modalService: NgbModal,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private jobPostsService: JobPostsService,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(params => {
			// if this.jopPostModalReference then do not open again, its already opened
			if (params['jop-post-popup'] && !this.jopPostModalReference) {
				this.openJobPostSubmit();
			}
		});

		this.jobPostsService.getAll().subscribe((data: any) => {
			console.log(data.docs);
			this.jobPosts = data.docs;
		});
	}

	loadPosts(): void {}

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
}
