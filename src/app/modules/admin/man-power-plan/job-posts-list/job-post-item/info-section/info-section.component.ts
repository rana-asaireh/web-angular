import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPostListService } from '../../job-post-list.service';

@Component({
	selector: 'hyr-info-section',
	templateUrl: './info-section.component.html',
	styleUrls: ['./info-section.component.scss'],
})
export class InfoSectionComponent implements OnInit, OnChanges {
	@Input() jobPost: any;
	recruiterStr = '';
	hiringMgrStr = '';
	role = 'super_admin';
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
	status = '';
	statusTextArr: string[] = [];
	statusClass = '';

	constructor(private currentUserService: CurrentUserService, private jobPostListService: JobPostListService) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.jobPost) {
			this.formatRecruiterStr();
			this.formatHiringMgrStr();
		}
	}

	ngOnInit(): void {
		console.log(this.currentUserService.getUserData());
		this.init();
	}

	init(): void {
		this.getStatus();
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
		} else if (this.status === 'Requested - On Hold') {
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
		} else {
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
		return this.role === 'super_admin';
	}

	isHiringManager(): boolean {
		return this.role === 'hiring_manager';
	}

	isApprover(): boolean {
		return this.role === 'approver';
	}

	isRecruiter(): boolean {
		return this.role === 'recruiter';
	}

	actOnJob(action: string): void {
		this.jobPostListService.performAction(this.jobPost._id, action).subscribe(data => {
			this.jobPost = data;
			this.init();
		});
	}

	showDetails(): void {}

	performAction(): void {
		if (this.action === 'Request Job') {
			this.actOnJob('request_job');
		}
		if (this.action === 'Details') {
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
