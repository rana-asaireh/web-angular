import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { JobPostGETModel } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-shared-approve-job-info',
	templateUrl: './shared-approve-job-info.component.html',
	styleUrls: ['./shared-approve-job-info.component.scss'],
})
export class SharedApproveJobInfoComponent {
	@Input() jobPost!: JobPostGETModel;

	constructor(private router: Router) {}

	navigateToJobDetailsPage(): void {
		this.router.navigate([`/admin/man-power-plan/job-details/${this.jobPost._id}`]);
	}
}
