import { Component, OnDestroy } from '@angular/core';
import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
	selector: 'hyr-jobs-routing-list',
	templateUrl: './jobs-routing-list.component.html',
	styleUrls: ['./jobs-routing-list.component.scss'],
})
export class JobsRoutingListComponent implements OnDestroy {
	BUDGET_VACANCIES = 'budget-vacancies';
	activeId = this.BUDGET_VACANCIES;
	routing = [
		{
			route: 'budget-vacancies',
			name: 'budgetedVacancies',
			label: 'budgeted_vacancies',
		},
		{
			route: 'jobs-requisitions',
			name: 'jobsRequisitions',
			label: 'jobs_requisitions_v2',
		},
		{
			route: 'published-jobs',
			name: 'publishedJobs',
			label: 'published_jobs',
		},
		{
			route: 'interviews',
			name: 'interviews',
			label: 'interviews',
		},
		{
			route: 'shared-profiles',
			name: 'sharedProfiles',
			label: 'shared_profiles',
		},
		{
			route: 'shared-offers',
			name: 'sharedOffers',
			label: 'shared_offers',
		},
		{
			route: 'shared-applicants',
			name: 'sharedApplicants',
			label: 'shared_applicants',
		},
	];
	routerSubscription: Subscription;

	constructor(public router: Router) {
		this.routerSubscription = this.router.events.subscribe(() => {
			const tree: UrlTree = this.router.parseUrl(this.router.url);
			const segmentsGroup: UrlSegmentGroup = tree.root.children[PRIMARY_OUTLET];
			const segments: UrlSegment[] = segmentsGroup?.segments;
			this.activeId = segments?.[segments.length - 1]?.path;
		});
	}

	ngOnDestroy() {
		this.routerSubscription.unsubscribe();
	}
}
