import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';

@Component({
	selector: 'hyr-job-customization-wrapper',
	templateUrl: './job-customization-wrapper.component.html',
	styleUrls: ['./job-customization-wrapper.component.scss'],
})
export class JobCustomizationWrapperComponent implements OnDestroy {
	activeId = 'create-job';
	routing = [
		{
			route: 'create-job',
			label: 'add_new_job_post',
		},
		{
			route: 'suggest-job',
			label: 'suggest_job_post',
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
