import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobPosts } from '@shared/models/job-post.model';
import { JobSeekerJobsService } from '../../job-seeker/jobs/job-seeker-jobs.service';

@Component({
	selector: 'hyr-landing-page-wrapper',
	templateUrl: './landing-page-wrapper.component.html',
	styleUrls: ['./landing-page-wrapper.component.scss'],
})
export class LandingPageWrapperComponent implements OnInit {
	jobPosts: JobPosts = {
		docs: [],
		totalDocs: 0,
		totalPages: 0,
		limit: 0,
	};

	constructor(private router: Router, private jobSeekerJobsService: JobSeekerJobsService) {}

	ngOnInit(): void {
		this.getJobsList(4);
	}

	redirectToAllJobs(): void {
		this.router.navigate(['/jobs']);
	}

	getJobsList(limit: number): any {
		const params = [
			{ name: 'sort', value: 'publishing_date:-1' },
			{ name: 'limit', value: limit + '' },
		];
		this.jobSeekerJobsService.getJobsList(1, params).subscribe((data: any) => {
			this.jobPosts = data;
		});
	}
}
