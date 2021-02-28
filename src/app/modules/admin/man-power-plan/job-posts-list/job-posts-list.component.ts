import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { OrgStructure } from '@shared/models/org-structure';
import { Subject } from 'rxjs';
import { JobPostSubmitComponent } from './job-post-submit/job-post-submit.component';
import { jobPostMock } from './mock_data';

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
	userOrgStructures: OrgStructure[] = [];
	form: FormGroup = new FormGroup({});
	orgStructDropdown: any;
	selectedOrgStructId: any;
	jopPostModalReference: NgbModalRef | null = null;
	reloadPostsSubject: Subject<void> = new Subject<void>();

	constructor(private modalService: NgbModal, private activatedRoute: ActivatedRoute, private router: Router) {}

	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(params => {
			// if this.jopPostModalReference then do not open again, its already opened
			if (params['jop-post-popup'] && !this.jobPostModalReference) {
				// TODO: pass id of the job post
				this.openJobPostSubmit(jobPostMock._id);
			}
		});
	}

	loadPosts(): void {}

	openJobPostSubmit(id?: string): void {
		this.jobPostModalReference = this.modalService.open(JobPostSubmitComponent, {
			size: 'xl',
			windowClass: 'jop-post-modal',
		});
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { 'jop-post-popup': true },
			queryParamsHandling: 'merge',
		});
		// here we need to listen when full details clicked
		this.jobPostModalReference.componentInstance.fullDetailsOpened.subscribe(() => {
			this.makeModalFullWidth();
		});

		// TODO: use id instead of jobPostMock._id
		console.log(id);
		this.jobPostModalReference.componentInstance.id = jobPostMock._id;

		if (jobPostMock._id) {
			this.jobPostModalReference.shown.subscribe(() => {
				this.makeModalFullWidth();
			});
		}

		this.jobPostModalReference.result.then(
			() => {
				this.reloadPosts();
				// clear rout parmas, as the popup is no longer open
				this.clearRouteParameters('jop-post-popup');
			},
			() => {
				// clear rout parmas, as the popup is no longer open
				this.clearRouteParameters('jop-post-popup');
			},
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

	reloadPosts(): void {
		this.reloadPostsSubject.next(); // reload job posts in hyr-job-post-item-wrapper component
	}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
	}
}
