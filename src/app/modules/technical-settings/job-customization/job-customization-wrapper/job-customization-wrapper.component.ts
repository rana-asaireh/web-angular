import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';

@Component({
	selector: 'hyr-job-customization-wrapper',
	templateUrl: './job-customization-wrapper.component.html',
	styleUrls: ['./job-customization-wrapper.component.scss'],
})
export class JobCustomizationWrapperComponent implements OnDestroy {
	activeId = 'job-analytics';
	routing = [
		{
			route: 'create-job',
			label: 'customize_add_new-job',
		},
		{
			route: 'suggest-job',
			label: 'customize_suggest_new_job',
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
