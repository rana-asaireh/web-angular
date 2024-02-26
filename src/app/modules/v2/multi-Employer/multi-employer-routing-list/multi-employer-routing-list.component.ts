import { Component, OnInit } from '@angular/core';
import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-multi-employer-routing-list',
	templateUrl: './multi-employer-routing-list.component.html',
	styleUrls: ['./multi-employer-routing-list.component.scss'],
})
export class MultiEmployerRoutingListComponent implements OnInit {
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

	constructor(public router: Router, private currentUserService: CurrentUserService) {
		this.router.events.subscribe(() => {
			this.getActiveId();
		});
	}

	ngOnInit(): void {
		this.getActiveId();
	}

	getActiveId(): void {
		const tree: UrlTree = this.router.parseUrl(this.router.url);
		const segmentsGroup: UrlSegmentGroup = tree.root.children[PRIMARY_OUTLET];
		const segments: UrlSegment[] = segmentsGroup.segments;
		this.activeId = segments[segments.length - 1].path;
	}

	isRouteVisible(routeName: string): boolean {
		const canSeeRoute = {
			company: () => {
				return this.currentUserService.hasPermission(ADMIN_ROLES.EMPLOYERS_LIST);
			},
			jobs: () => {
				return this.currentUserService.hasPermission(ADMIN_ROLES.EMPLOYERS_JOBS_LIST);
			},
		};

		return canSeeRoute[routeName]();
	}
}
