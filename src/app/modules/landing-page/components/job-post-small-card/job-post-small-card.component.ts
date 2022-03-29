import { Component, Input, OnInit } from '@angular/core';
import { City } from '@shared/models/countries-and-cities.model';
import { JobPosts } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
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

	constructor(private jobSeekerJobsService: JobSeekerJobsService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.getJobsList(this.limit);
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
				data?.docs.forEach((jobPost: any) => {
					jobPost.extra_details.job_city.map((jobCity: City) => {
						jobCity.job_post = this.translateField(jobCity);
					});
					jobPost.extra_details.job_country.job_post = this.translateField(
						jobPost.extra_details?.job_country,
					);
				});
				this.jobPosts = data;
			});
	}

	translateField(item: any): string {
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();
		return item.translations?.[language]?.job_post || item?.job_post;
	}
}
