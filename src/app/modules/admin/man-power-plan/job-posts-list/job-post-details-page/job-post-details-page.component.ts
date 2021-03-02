import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Location } from '@angular/common';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../job-post-list.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { JobPostSubmitComponent } from '../job-post-submit/job-post-submit.component';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-job-post-details-page',
	templateUrl: './job-post-details-page.component.html',
	styleUrls: ['./job-post-details-page.component.scss'],
})
export class JobPostDetailsPageComponent implements OnInit {
	jobPost!: JobPost;
	id = '';
	units: { unitName: string; levelName: string }[] = [];
	jobPostModalReference: NgbModalRef | null = null;
	jopPostModalReference: NgbModalRef | null = null;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private location: Location,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.id = params.get('jobPostId') as string;
			this.loadJobPost();
		});
	}

	loadJobPost(): void {
		this.jobPostListService.getJobPostById(this.id).subscribe(
			(data: any) => {
				this.jobPost = data as JobPost;
				for (const unit of data.basic_details.org_structure_units) {
					this.units.push({ unitName: unit.name, levelName: unit.level.name });
				}
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	goBack(): void {
		this.location.back();
	}

	openJobPostSubmit(): void {
		this.jobPostModalReference = this.modalService.open(JobPostSubmitComponent, {
			size: 'xl',
			windowClass: 'jop-post-modal',
		});
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: { 'jop-post-popup': true, 'jop-post-id': this.id },
			queryParamsHandling: 'merge',
		});
		// here we need to listen when full details clicked
		this.jobPostModalReference.componentInstance.fullDetailsOpened.subscribe(() => {
			this.makeModalFullWidth();
		});

		this.jobPostModalReference.componentInstance.id = this.id;

		if (this.id) {
			this.jobPostModalReference.shown.subscribe(() => {
				this.makeModalFullWidth();
			});
		}

		this.jobPostModalReference.result.then(
			() => {
				this.loadJobPost();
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
			relativeTo: this.route,
			queryParams: { [params]: undefined },
			queryParamsHandling: 'merge',
		});
	}
}
