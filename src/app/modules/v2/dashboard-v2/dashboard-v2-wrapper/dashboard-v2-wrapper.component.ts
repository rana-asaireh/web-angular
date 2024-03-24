import { Component, OnDestroy } from '@angular/core';

import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';
import { Subscription } from 'rxjs';
@Component({
	selector: 'hyr-dashboard-v2-wrapper',
	templateUrl: './dashboard-v2-wrapper.component.html',
	styleUrls: ['./dashboard-v2-wrapper.component.scss'],
})
export class DashboardV2WrapperComponent implements OnDestroy {
	activeId = 'job-analytics';
	routing = [
		{
			route: 'job-analytics',
			label: 'job_analytics',
		},
		{
			route: 'job-requisitions',
			label: 'job_requisitions',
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
