import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobPosts } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobSeekerJobsService } from '../../job-seeker/jobs/job-seeker-jobs.service';

@Component({
	selector: 'hyr-landing-page-wrapper',
	templateUrl: './landing-page-wrapper.component.html',
	styleUrls: [
		'./landing-page-wrapper.component.scss',
		'./samsung-landing-page-styles.scss',
		'./coolinc-landing-page-styles.scss',
		'./general-landing-page-styles.scss',
	],
})
export class LandingPageWrapperComponent implements OnInit, OnDestroy {
	jobPosts: JobPosts = {
		docs: [],
		totalDocs: 0,
		totalPages: 0,
		limit: 0,
	};
	samsung = false;
	coolinc = false;
	general = false;
	lastScrollTop = window.pageYOffset || document.documentElement.scrollTop;
	constructor(
		private router: Router,
		private jobSeekerJobsService: JobSeekerJobsService,
		public currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getJobsList(4);
		// TODO: until we implement home page in db
		this.samsung = location.hostname.includes('samsung');
		this.coolinc = location.hostname.includes('coolinc');
		this.general =
			location.hostname.includes('staging') ||
			location.hostname.includes('localhost') ||
			(!this.samsung && !this.coolinc);

		document.addEventListener('scroll', this.scrollEventListener);
	}

	scrollEventListener(): void {
		const st = window.pageYOffset || document.documentElement.scrollTop;
		if (st > this.lastScrollTop) {
			document.querySelector('#header')?.classList.add('header-fixed');
		} else {
			document.querySelector('#header')?.classList.remove('header-fixed');
		}
		this.lastScrollTop = st <= 0 ? 0 : st;
	}

	ngOnDestroy(): void {
		document.removeEventListener('scroll', this.scrollEventListener);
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
