import { Component, Input, OnInit } from '@angular/core';
import { JobPosts } from '@shared/models/job-post.model';
import { JobSeekerJobsService } from '../../../job-seeker/jobs/job-seeker-jobs.service';

@Component({
	selector: 'hyr-job-post-small-card',
	templateUrl: './job-post-small-card.component.html',
	styleUrls: ['./job-post-small-card.component.scss'],
})
export class JobPostSmallCardComponent implements OnInit {
	@Input() wrapperClasses = '';
	@Input() itemClasses = '';
	@Input() title = '';
	@Input() limit = '3';
	// expecting sectors to be passed as string of ids comma separated
	@Input() sectors = '';
	jobPosts!: JobPosts;

	constructor(private jobSeekerJobsService: JobSeekerJobsService) {}

	ngOnInit(): void {
		this.getJobsList(this.limit);
	}

	getJobsList(limit: string): any {
		const params = [
			{ name: 'sort', value: 'publishing_date:-1' },
			{ name: 'limit', value: +limit + '' },
		];
		const sectors = this.sectors?.split(',');
		sectors?.forEach(sector => {
			params.push({
				name: 'sector',
				value: sector?.trim(),
			});
		});

		this.jobSeekerJobsService.getJobsList(1, params).subscribe((data: any) => {
			this.jobPosts = data;
		});
	}
}
