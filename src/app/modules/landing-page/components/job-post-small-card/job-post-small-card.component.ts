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
	@Input() isFlatCard: string | boolean = false;
	@Input() showViewAllJobsButton: string | boolean = false;
	// expecting sectors to be passed as string of ids comma separated
	@Input() sectors = '';
	jobPosts!: JobPosts;
	isNotNullable = isNotNullable;

	constructor(private jobSeekerJobsService: JobSeekerJobsService) {}

	ngOnInit(): void {
		this.getJobsList(this.limit);
		this.isFlatCard = this.isFlatCard === 'true';
		this.showViewAllJobsButton = this.showViewAllJobsButton === 'true';
	}

	getJobsList(limit: string): any {
		const params = {
			page: 1,
			sort: 'publishing_date:-1',
			limit: +limit,
			...(isNotNullable(this.sectors) && { sector: this.sectors.split(',').map(sector => sector.trim()) }),
		};
		this.jobSeekerJobsService.getJobsList(params).subscribe((data: any) => {
			this.jobPosts = data;
		});
	}
}
