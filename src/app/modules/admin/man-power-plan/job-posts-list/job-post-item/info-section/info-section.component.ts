import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPostListService } from '../../job-post-list.service';
import { JOB_POST_ITEM_ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { Actions } from './actions';
import { EditJobPostEvent, JobPost } from '@shared/models/job-post-item.model';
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
	@Output() editJobPostItem = new EventEmitter<EditJobPostEvent>();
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
				if (arr.indexOf(adminSt) === -1) {
					arr.push(adminSt);
				}
			}
		}
		this.hiringMgrStr = arr.join(', ');
	}

	// preform an action on job post like: approve, publish or cancel
	actOnJob(action: string, reason?: string): void {
		this.jobPostListService.performAction(this.jobPost._id, action, { reason }).subscribe(data => {
			this.jobPost = data;
			if (
				action === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB ||
				action === JOB_POST_ITEM_ACTIONS.APPROVE_JOB ||
				action === JOB_POST_ITEM_ACTIONS.REJECT_JOB
			) {
				this.jobPostUpdated.emit();
			} else {
				this.jobPostUpdated.emit(data._id);
			}
			this.init();
			this.toastService.show(this.translate.instant('man_power_plan.success'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}

	showDetails(): void {
		this.router.navigate(['admin/man-power-plan/details', { jobPostId: this.jobPost._id }]);
	}

	performAction(action: { key: string }): void {
		if (action.key === JOB_POST_ITEM_ACTIONS.DETAILS) {
			this.showDetails();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.REQUEST_JOB) {
			this.editJobPostItem.emit({
				jobPost: this.jobPost,
				requestJob: true,
			});
		} else if (action.key === 'reject_job') {
			this.openReasonForRejectionModal();
		} else {
			this.openConfirmation(action);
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
		modal.result
			.then(() => {
				// save button clicked
				this.actOnJob(JOB_POST_ITEM_ACTIONS.REJECT_JOB, form.value.reason);
			})
			.catch(() => {});
	}

	openConfirmation(action: any): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.body = this.translate.instant(action.confirmationLabel);
		modalReference.result
			.then(() => {
				// perform action on job
				this.actOnJob(action.key);
			})
			.catch(() => {});
	}
}
