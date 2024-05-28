import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';

@Component({
	selector: 'hyr-filter-customization-wrapper',
	templateUrl: './filter-customization-wrapper.component.html',
	styleUrls: ['./filter-customization-wrapper.component.scss'],
})
export class FilterCustomizationWrapperComponent implements OnDestroy {
	activeId = 'all-job';
	routing = [
		{
			route: 'all-job',
			label: 'all_jobs',
		},
		{
			route: 'my-job',
			label: 'my_jobs',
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
