import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';
import { FIXED_ROLES_KEYS, ADMIN_ROLES } from '@shared/constants/roles';
import { EditJobPostEvent, JobPost, Status } from '@shared/models/job-post-item.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { JobPostListService } from '../job-posts-list/job-post-list.service';

@Component({
	selector: 'hyr-main-job-post-action',
	templateUrl: './main-job-post-action.component.html',
	styleUrls: ['./main-job-post-action.component.scss'],
})
export class MainJobPostActionComponent implements OnChanges {
	@Input() jobPost!: JobPost;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() jobPostUpdated = new EventEmitter<any>();
	@Output() editJobPostItem = new EventEmitter<EditJobPostEvent>();
	mainActions?: {
		key: string;
		label: string;
		roles?: Function | string[];
		permission: string[];
		confirmationLabel: string;
		icon: string;
		isMainActionButton: boolean;
	}[];
	status?: Status;
	constructor(
		private jobListService: JobPostListService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private router: Router,
		private translate: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnChanges(change: SimpleChanges): void {
		if (change?.jobPost?.currentValue) {
			this.getStatus();
			this.getMainActions();
		}
	}

	performActionOnJob(
		action: string,
		data?: string,
		params?: { send_email: boolean; move_to_unsuccessful_stage: boolean },
	): void {
		let body = {};
		if (action === JOB_POST_ITEM_ACTIONS.REJECT_JOB) {
			body = { reason: data };
		} else if (action === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			body = { expiry_date: data };
		}
		this.jobListService.performAction(this.jobPost._id, action, body, params).subscribe(res => {
			this.jobPost = res;
			if (
				action === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB ||
				action === JOB_POST_ITEM_ACTIONS.APPROVE_JOB ||
				action === JOB_POST_ITEM_ACTIONS.REJECT_JOB
			) {
				this.jobPostUpdated.emit();
			} else {
				this.jobPostUpdated.emit(res._id);
			}
			this.toastService.show(this.translate.instant('man_power_plan.success'), {
				classname: 'bg-success text-light',
			});
		});
	}

	performAction(action: { key: string }): void {
		if (action.key === JOB_POST_ITEM_ACTIONS.REQUEST_JOB) {
			return this.editJobPostItem.emit({
				jobPost: this.jobPost,
				requestJob: true,
			});
		} else if (action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB) {
			if (
				this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isSiteEmployer() ||
				this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER) ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE)
			) {
				this.router.navigate([`/admin/man-power-plan/edit-vacancy/${this.jobPost._id}`], {
					queryParams: { publish: true },
				});
				return;
			}
		}
		this.openConfirmation(action);
	}

	openConfirmation(action: any): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.body = this.translate.instant(action.confirmationLabel);
		modalReference.componentInstance.header = this.translate.instant(action.label);
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.result
			.then(() => {
				// perform action on job
				this.performActionOnJob(action.key);
			})
			.catch(() => {});
	}

	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history?.length) {
			this.status = status_history[status_history.length - 1].status;
		}
	}

	getMainActions(): void {
		const status =
			!this.status &&
			this.jobPost?.suggested_by?._id &&
			!this.jobPost?.created_by?.type &&
			this.websiteSettings?.hiring_manager_suggesting_job
				? JOB_STATUS.SUGGESTED_JOB
				: this.status?.name;

		this.mainActions = this.jobListService.getJobMainActionButton(status ?? '', this.jobPost, this.websiteSettings);

		if (this.websiteSettings?.multi_employer_enabled) {
			this.mainActions = this.mainActions?.filter(action => {
				if (action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB) {
					return this.jobPost?.site_manager_approval?.status?.status?.name === JOB_STATUS.REQUESTED_APPROVED;
				}
				return action.key !== JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY;
			});
		}
	}
}
