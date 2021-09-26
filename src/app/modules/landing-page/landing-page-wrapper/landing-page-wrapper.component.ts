import { Observable, combineLatest } from 'rxjs';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobPosts } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobSeekerJobsService } from '../../job-seeker/jobs/job-seeker-jobs.service';
import { apiPaths } from '@shared/api-paths';
import { ListService } from '../../admin/dropdown-values/list/list.service';

@Component({
	selector: 'hyr-landing-page-wrapper',
	templateUrl: './landing-page-wrapper.component.html',
	styleUrls: [
		'./doh-landing-page-styles.scss',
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
	doh = false;
	samsung = false;
	coolinc = false;
	general = false;
	lastScrollTop = window.pageYOffset || document.documentElement.scrollTop;
	headOfficeJobsList$: Observable<any> = new Observable();
	restaurantsJobsList$: Observable<any> = new Observable();

	constructor(
		private router: Router,
		private jobSeekerJobsService: JobSeekerJobsService,
		public currentUserService: CurrentUserService,
		private listService: ListService,
	) {}

	ngOnInit(): void {
		this.getJobsList(4);
		// TODO: until we implement home page in db
		this.samsung = location.hostname.includes('samsung');
		this.coolinc = location.hostname.includes('coolinc');
		this.doh = location.hostname.includes('doh');
		this.general =
			location.hostname.includes('staging') ||
			location.hostname.includes('localhost') ||
			(!this.samsung && !this.coolinc && !this.doh);

		document.addEventListener('scroll', this.scrollEventListener);

		if (this.coolinc) {
			combineLatest([
				this.listService.getList(
					apiPaths.admin.dropdownValues.sectors,
					{ name: 'Hospitality-Corporation', exact_match: true },
					DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
				),
				this.listService.getList(
					apiPaths.admin.dropdownValues.sectors,
					{ name: 'Hospitality-Restaurants', exact_match: true },
					DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
				),
			]).subscribe(([headOffice, restaurantSector]) => {
				if (headOffice?.docs?.length) {
					this.headOfficeJobsList$ = this.getJobsList(2, headOffice?.docs[0]?._id || '');
				}
				if (restaurantSector?.docs?.length) {
					this.restaurantsJobsList$ = this.getJobsList(2, restaurantSector?.docs[0]?._id || '');
				}
			});
		}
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

	getJobsList(limit: number, sector?: string): any {
		const params = [
			{ name: 'sort', value: 'publishing_date:-1' },
			{ name: 'limit', value: limit + '' },
		];
		if (sector) {
			params.push({
				name: 'sector',
				value: sector,
			});
			return this.jobSeekerJobsService.getJobsList(1, params);
		}
		this.jobSeekerJobsService.getJobsList(1, params).subscribe((data: any) => {
			this.jobPosts = data;
		});
	}
}
