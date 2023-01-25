import { Component, Input, OnInit } from '@angular/core';
import { JobPosts } from '@shared/models/job-post.model';
import { isNotNullable } from '@shared/utilities/object';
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
	@Input() isFlat = '';
	// expecting sectors to be passed as string of ids comma separated
	@Input() sectors = '';
	jobPosts!: JobPosts;
	isNotNullable = isNotNullable;
	isFlatCard = false;

	constructor(private jobSeekerJobsService: JobSeekerJobsService) {}

	ngOnInit(): void {
		this.getJobsList(this.limit);
		this.isFlatCard = this.isFlat === 'true';
	}

	getJobsList(limit: string): any {
		this.jobSeekerJobsService
			.getJobsList({
				page: 1,
				sort: 'publishing_date:-1',
				limit: +limit,
				sector: this.sectors.split(',').map(sector => sector.trim()),
			})
			.subscribe((data: any) => {
				this.jobPosts = data;
			});
	}
}
