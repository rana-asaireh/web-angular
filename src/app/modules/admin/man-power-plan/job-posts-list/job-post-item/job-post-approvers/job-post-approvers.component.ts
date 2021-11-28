import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Approver } from '@shared/models/approver.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-job-post-approvers',
	templateUrl: './job-post-approvers.component.html',
	styleUrls: ['./job-post-approvers.component.scss'],
})
export class JobPostApproversComponent implements OnInit {
	@Input() approvers: Approver[] | undefined;

	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {}

	getStatusColor(status: string): string {
		if (status === 'Requested - Approved') {
			return 'text-success';
		} else if (status === 'Requested - Pending') {
			return 'text-warning';
		} else if (status === 'Requested - Rejected') {
			return 'text-danger';
		}
		return '';
	}

	formatAdminsStr(admins: any[]): string {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const admin of admins) {
			const adminSt = fullNamePipe.transform(admin);
			arr.push(adminSt);
		}
		return arr.join(', ');
	}

	displayApproverStatus(status: string): string {
		const arr = status.split(' - ');
		return arr[1];
	}
}
