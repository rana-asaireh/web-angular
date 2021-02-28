import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPostListService } from '../../job-post-list.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { Actions } from './actions';
import { JobPost } from '@shared/models/job-post-item.model';

@Component({
	selector: 'hyr-info-section',
	templateUrl: './info-section.component.html',
	styleUrls: ['./info-section.component.scss'],
})
export class InfoSectionComponent implements OnInit, OnChanges {
	@ViewChild('details') details: any;
	@Input() type = '';
	@Input() received = false;
	@Input() jobPost!: JobPost;
	recruiterStr = '';
	hiringMgrStr = '';
	status = '';
	statusTextArr: string[] = [];
	statusClass = '';
	actionsObj!: Actions;
	actions: any[] = [];

	constructor(
		private currentUserService: CurrentUserService,
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private toastService: ToastService,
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
		this.styleStatus();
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

	styleStatus(): void {
		this.statusTextArr = this.status.split(' - ');
		this.statusTextArr[0] = this.statusTextArr[0] + ' - ';
		if (this.statusTextArr[1] === 'Pending') {
			this.statusClass = 'text-warning';
		} else if (this.statusTextArr[1] === 'Approved' || this.statusTextArr[1] === 'Active') {
			this.statusClass = 'text-success';
		} else if (this.statusTextArr[1] === 'Rejected' || this.statusTextArr[1] === 'Expired') {
			this.statusClass = 'text-danger';
		} else {
			this.statusClass = 'text-headings opacity-3';
		}
	}

	actOnJob(action: string): void {
		this.jobPostListService.performAction(this.jobPost._id, action).subscribe(
			data => {
				this.jobPost = data;
				this.init();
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
		this.modalService.open(this.details, { ariaLabelledBy: 'modal-basic-title', centered: true });
	}

	performAction(action: any): void {
		if (action.key === 'details') {
			this.showDetails();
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
}
