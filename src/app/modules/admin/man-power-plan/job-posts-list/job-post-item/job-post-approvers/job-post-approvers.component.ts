import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-job-post-approvers',
	templateUrl: './job-post-approvers.component.html',
	styleUrls: ['./job-post-approvers.component.scss'],
})
export class JobPostApproversComponent implements OnInit {
	@Input() approvers: any[] = [];

	constructor() {}

	ngOnInit(): void {}

	getStatusColor(status: string): string {
		if (status === 'Approved') {
			return 'text-success';
		} else if (status === 'Pending') {
			return 'text-warning';
		} else if (status === 'Rejected') {
			return 'text-danger';
		}
		return '';
	}
}
