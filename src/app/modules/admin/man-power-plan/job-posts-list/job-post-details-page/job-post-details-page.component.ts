import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../job-post-list.service';
import { JobPostSubmitComponent } from '../job-post-submit/job-post-submit.component';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Location } from '@angular/common';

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
	showDeleteButton = true;
	isAdmin = false;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private location: Location,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.id = params.get('jobPostId') as string;
			this.loadJobPost();
		});
		this.isAdmin = this.currentUserService.getUserType() === 'Admin';
	}

	loadJobPost(): void {
		this.jobPostListService.getJobPostById(this.id).subscribe((data: any) => {
			this.jobPost = data as JobPost;
			if (this.jobPost.status_history[this.jobPost.status_history.length - 1].status.name.includes('Published')) {
				this.showDeleteButton = false;
			}
			for (const unit of data.basic_details.org_structure_units) {
				this.units.push({ unitName: unit.name, levelName: unit.level.name });
			}
		});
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
		this.jobPostModalReference.componentInstance.isEdit = !!this.id;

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
				});
				this.router.navigate([`admin/man-power-plan`]);
			},
			() => {},
		);
	}

	goBack(): void {
		this.location.back();
	}
}
