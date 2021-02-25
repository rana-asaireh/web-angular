import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPostListService } from '../../job-post-list.service';
import { FIXED_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { Actions } from './actions';

@Component({
	selector: 'hyr-info-section',
	templateUrl: './info-section.component.html',
	styleUrls: ['./info-section.component.scss'],
})
export class InfoSectionComponent implements OnInit, OnChanges {
	@ViewChild('details') details: any;
	@Input() type = '';
	@Input() jobPost: any;
	recruiterStr = '';
	hiringMgrStr = '';
	action = '';
	statuses = [
		'Requested - Pending',
		'Requested - Approved',
		'Requested - Rejected',
		'Requested - On Hold',
		'Requested - Cancelled',
		'Published - Active',
		'Published - Expired',
		'Published - On Hold',
		'Published - Cancelled',
	];
	status = this.statuses[2];
	statusTextArr: string[] = [];
	statusClass = '';
	actions: Actions | undefined;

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
		this.actions = new Actions(this.currentUserService);
		console.log(this.actions.isRecruiter());
		console.log(this.actions.isAdmin());
		console.log(this.actions.isApprover());
		console.log(this.actions.isHiringManager());
		this.init();
	}

	init(): void {
		// this.getStatus();
		this.getAction();
		this.styleStatus();
	}

	formatRecruiterStr(): void {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const rec of this.jobPost.basic_details.recruiters) {
			const recSt = fullNamePipe.transform(rec);
			arr.push(recSt);
		}
		this.recruiterStr = arr.join(', ');
	}

	formatHiringMgrStr(): void {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const mgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of mgr.admins) {
				const adminSt = fullNamePipe.transform(admin);
				arr.push(adminSt);
			}
		}
		this.hiringMgrStr = arr.join(', ');
	}

	getAction(): void {
		if (this.status === 'Requested - Pending') {
			this.action = '';
		} else if (this.status === 'Requested - Approved' && (this.isAdmin() || this.isRecruiter())) {
			this.action = 'Publish';
		} else if (this.status === 'Requested - Rejected') {
			this.action = 'Details';
		} else if (
			this.status === 'Requested - On Hold' &&
			(this.isAdmin() || this.isHiringManager() || this.isRecruiter())
		) {
			this.action = 'Request Job';
		} else if (this.status === 'Requested - Cancelled') {
			this.action = 'Details';
		} else if (this.status === 'Published - Active') {
			this.action = '';
		} else if (this.status === 'Published - Expired') {
			this.action = '';
		} else if (this.status === 'Published - On Hold') {
			this.action = '';
		} else if (this.status === 'Published - Cancelled') {
			this.action = '';
		} else if (this.isAdmin() || this.isHiringManager() || this.isRecruiter()) {
			this.action = 'Request Job';
		}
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

	isAdmin(): boolean {
		return this.currentUserService.hasPermission(''); // to be changed
	}

	isHiringManager(): boolean {
		return this.currentUserService.hasFixedRole(FIXED_ROLES[0].key);
	}

	isApprover(): boolean {
		return this.currentUserService.hasFixedRole(FIXED_ROLES[4].key);
	}

	isRecruiter(): boolean {
		return this.currentUserService.hasFixedRole(FIXED_ROLES[1].key);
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

	performAction(): void {
		if (this.action === 'Request Job') {
			this.actOnJob('request_job');
		}
		if (this.action === 'Details') {
			this.showDetails();
		}
		if (this.action === 'Publish') {
			this.actOnJob('publish_job');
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
