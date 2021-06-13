import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobPostGETModel } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-job-post-small-card',
	templateUrl: './job-post-small-card.component.html',
	styleUrls: ['./job-post-small-card.component.scss'],
})
export class JobPostSmallCardComponent implements OnInit {
	@Input() jobPost!: JobPostGETModel;

	constructor(private router: Router) {}

	ngOnInit(): void {}

	redirectToSignUp(): void {
		this.router.navigate(['/auth/jobseeker/signup']);
	}

	redirectToJobDetails(): void {
		this.router.navigate(['/jobs/details', this.jobPost._id]);
	}
}
