import { Component, OnDestroy, OnInit } from '@angular/core';

import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Subscription } from 'rxjs';
@Component({
	selector: 'hyr-dashboard-v2-wrapper',
	templateUrl: './dashboard-v2-wrapper.component.html',
	styleUrls: ['./dashboard-v2-wrapper.component.scss'],
})
export class DashboardV2WrapperComponent implements OnInit, OnDestroy {
	activeId = 'job-analytics';
	hasMultipleRoutes = false;
	routing: { route: string; label: string }[] = [];
	routerSubscription: Subscription;
	constructor(public router: Router, public currentUserService: CurrentUserService) {
		this.routerSubscription = this.router.events.subscribe(() => {
			const tree: UrlTree = this.router.parseUrl(this.router.url);
			const segmentsGroup: UrlSegmentGroup = tree.root.children[PRIMARY_OUTLET];
			const segments: UrlSegment[] = segmentsGroup?.segments;
			this.activeId = segments?.[segments.length - 1]?.path;
		});
	}

	ngOnInit(): void {
		this.initializeRouting();
		this.sethasMultipleRoutes();
	}

	initializeRouting(): void {
		this.routing = [
			...(this.currentUserService.haveDashboardAnalyticsPermissions()
				? [{ route: 'job-analytics', label: 'job_analytics' }]
				: []),
			...(this.currentUserService.haveDashboardRequisitionPermissions()
				? [{ route: 'job-requisitions', label: 'job_requisitions' }]
				: []),
			...(this.currentUserService.haveDashboardCandidateAnalyticsPermissions()
				? [{ route: 'candidate-analytics', label: 'candidate_analytics' }]
				: []),
		];
	}

	sethasMultipleRoutes(): void {
		this.hasMultipleRoutes = this.routing.length > 1;
	}

	ngOnDestroy() {
		this.routerSubscription.unsubscribe();
	}
}
