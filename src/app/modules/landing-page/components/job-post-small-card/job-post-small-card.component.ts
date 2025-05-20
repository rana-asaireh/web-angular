import { Component, Input, OnInit } from '@angular/core';
import { JobPostGETModel, JobPosts } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { isNotNullable } from '@shared/utilities/object';
import { JobSeekerJobsService } from '../../../job-seeker/jobs/job-seeker-jobs.service';
import { Router } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SafeUrl } from '@angular/platform-browser'; // Import SafeUrl
import { apiPaths } from '@shared/api-paths';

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
	logo: SafeUrl | undefined = undefined; // Add logo property
	logoError = false; // Add logoError property

	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		private currentUserService: CurrentUserService,
		private route: Router,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getJobsList(this.limit);
		this.isSignupVisible = this.websiteSettingsService.getWebsiteSettings()?.login_and_signup_section_visibility;
		this.isFlatCard = this.isFlatCard === 'true';
		this.showViewAllJobsButton = this.showViewAllJobsButton === 'true';
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isCurrentUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		// this.getLogo(); // Call getLogo - Note: This component iterates over jobPosts, so logo should be handled per jobPost in the HTML or a child component. Let's handle it in HTML for now, similar to job-list-item.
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

	getLogoUrl({ jobPost }: { jobPost: JobPostGETModel }): string | undefined {
		const logoDetails = jobPost?.basic_details?.org_structure?.logo;
		if (!logoDetails) {
			return undefined;
		}
		const logoUrl = logoDetails.translations?.[this.currentUserLanguage] ?? logoDetails.logo;
		return logoUrl ? apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(logoUrl)) : undefined;
	}
}
