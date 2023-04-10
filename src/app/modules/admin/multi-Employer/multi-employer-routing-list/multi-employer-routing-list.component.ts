import { Component } from '@angular/core';
import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';

@Component({
	selector: 'hyr-multi-employer-routing-list',
	templateUrl: './multi-employer-routing-list.component.html',
	styleUrls: ['./multi-employer-routing-list.component.scss'],
})
export class MultiEmployerRoutingListComponent {
	activeId = 'company';
	routing = [
		{
			route: 'company',
			name: 'company',
			label: 'company',
		},
		{
			route: 'jobs',
			name: 'jobs',
			label: 'jobs',
		},
	];

	constructor(public router: Router) {
		this.router.events.subscribe(() => {
			const tree: UrlTree = this.router.parseUrl(this.router.url);
			const segmentsGroup: UrlSegmentGroup = tree.root.children[PRIMARY_OUTLET];
			const segments: UrlSegment[] = segmentsGroup.segments;
			this.activeId = segments[segments.length - 1].path;
		});
	}
}
