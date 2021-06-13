import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AgencySharedJob } from '@shared/models/agency-shared-jobs.model';

@Component({
	selector: 'hyr-shared-job-item',
	templateUrl: './shared-job-item.component.html',
	styleUrls: ['./shared-job-item.component.scss'],
})
export class SharedJobItemComponent implements OnInit {
	@Input() sharedJob!: AgencySharedJob;

	constructor(private router: Router) {}

	ngOnInit(): void {}

	redirectToUploadCV(): void {
		this.router.navigate(['agency/upload-cv', { jobPost: this.sharedJob.job_post._id }]);
	}
}
