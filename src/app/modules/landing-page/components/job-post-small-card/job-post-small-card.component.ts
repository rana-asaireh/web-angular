import { Component, Input, OnInit } from '@angular/core';
import { JobPosts } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { isNotNullable } from '@shared/utilities/object';
import { JobSeekerJobsService } from '../../../job-seeker/jobs/job-seeker-jobs.service';
import { Router } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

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
	isCurrentUserLoggedIn = false;
	currentUserLanguage = '';
	isSignupVisible = false;

	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		private currentUserService: CurrentUserService,
		private route: Router,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getJobsList(this.limit);
		this.loadWebsiteSettings();
		this.isFlatCard = this.isFlatCard === 'true';
		this.showViewAllJobsButton = this.showViewAllJobsButton === 'true';
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isCurrentUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.isSignupVisible = websiteSettings?.login_and_signup_section_visibility;
		});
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

	navigateToJobDetails(id: string): void {
		this.route.navigate(['/jobs/details/', id]);
	}

	navigateToSignup(event: MouseEvent): void {
		event.stopPropagation();
		this.route.navigate(['/auth/jobseeker/signup']);
	}
}
