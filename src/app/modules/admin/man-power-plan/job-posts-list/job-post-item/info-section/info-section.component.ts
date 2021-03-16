import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPostListService } from '../../job-post-list.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { Actions } from './actions';
import { JobPost } from '@shared/models/job-post-item.model';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReasonForRejectionComponent } from '../../reason-for-rejection/reason-for-rejection.component';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-info-section',
	templateUrl: './info-section.component.html',
	styleUrls: ['./info-section.component.scss'],
})
export class InfoSectionComponent implements OnInit, OnChanges {
	@Input() type = '';
	@Input() received = false;
	@Input() showActions = true;
	@Input() jobPost!: JobPost;
	@Input() websiteSettings: any = null;
	@Output() jobPostUpdated = new EventEmitter<any>();
	recruiterStr = '';
	hiringMgrStr = '';
	status = '';
	actionsObj!: Actions;
	actions: any[] = [];
	currency = '';

	constructor(
		private currentUserService: CurrentUserService,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private router: Router,
		private modalService: NgbModal,
		private translate: TranslateService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.jobPost) {
			this.formatRecruiterStr();
			this.formatHiringMgrStr();
		}
	}

	ngOnInit(): void {
		this.actionsObj = new Actions(this.currentUserService);
		this.actionsObj.getActions();
		this.init();
	}

	init(): void {
		this.getStatus();
		if (this.type === 'job_requisitions' && this.received) {
			this.actions = this.actionsObj.getReceivedJobActions();
		} else {
			this.actions = this.actionsObj.filterActions(this.status);
		}
	}

	formatRecruiterStr(): void {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const rec of this.jobPost.basic_details.recruiters) {
			const recSt = fullNamePipe.transform(rec as any);
			arr.push(recSt);
		}
		this.recruiterStr = arr.join(', ');
	}

	formatHiringMgrStr(): void {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const mgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of mgr.admins) {
				const adminSt = fullNamePipe.transform(admin as any);
				arr.push(adminSt);
			}
		}
		this.hiringMgrStr = arr.join(', ');
	}

	// preform an action on job post like: approve, publish or cancel
	actOnJob(action: string, reason?: string): void {
		this.jobPostListService.performAction(this.jobPost._id, action, { reason }).subscribe(
			data => {
				this.jobPost = data;
				if (action === 'publish_job' || action === 'approve_job' || action === 'reject_job') {
					this.jobPostUpdated.emit();
				} else {
					this.jobPostUpdated.emit(data._id);
				}
				this.init();
				this.toastService.show(this.translate.instant('man_power_plan.success'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
			error => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	showDetails(): void {
		this.router.navigate(['admin/man-power-plan/details', { jobPostId: this.jobPost._id }]);
	}

	performAction(action: any): void {
		if (action.key === 'details') {
			this.showDetails();
		} else if (action.key === 'reject_job') {
			this.openReasonForRejectionModal();
		} else if (action.key === 'approve_job') {
			this.approveJob(action.key);
		} else if (action.key === 'publish_job') {
			this.publishJob(action.key);
		} else {
			this.actOnJob(action.key);
		}
	}

	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history.length === 0) {
			this.status = '';
			return;
		}
		this.status = status_history[status_history.length - 1].status.name;
	}

	openReasonForRejectionModal(): void {
		const form = new FormGroup({});
		const modal = this.modalService.open(ReasonForRejectionComponent, { centered: true });
		modal.componentInstance.form = form;
		modal.result.then(() => {
			// save button clicked
			this.actOnJob('reject_job', form.value.reason);
		});
	}

	approveJob(action: string): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = this.translate.instant(
			'man_power_plan.approve_job_post_confirmation_title',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'man_power_plan.approve_job_post_confirmation_body',
		);
		modalReference.result
			.then(() => {
				// approve job
				this.actOnJob(action);
			})
			.catch(() => {});
	}

	publishJob(action: string): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = this.translate.instant(
			'man_power_plan.publish_job_post_confirmation_title',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'man_power_plan.publish_job_post_confirmation_body',
		);
		modalReference.result
			.then(() => {
				// publish job
				this.actOnJob(action);
			})
			.catch(() => {});
	}
}
