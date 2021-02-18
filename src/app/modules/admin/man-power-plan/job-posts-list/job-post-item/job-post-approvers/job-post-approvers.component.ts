import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-job-post-approvers',
	templateUrl: './job-post-approvers.component.html',
	styleUrls: ['./job-post-approvers.component.scss'],
})
export class JobPostApproversComponent implements OnInit {
	@Input() approvers: any[] = [];
	date = new Date();
	status = 'approved';

	constructor() {}

	ngOnInit(): void {}

	getStatusColor(): string {
		if (this.status === 'approved') {
			return 'text-success';
		} else if (this.status === 'pending') {
			return 'text-warning';
		} else if (this.status === 'rejected') {
			return 'text-danger';
		}
		return '';
	}
}
