import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
	ActivatedRoute,
	NavigationEnd,
	PRIMARY_OUTLET,
	Router,
	UrlSegment,
	UrlSegmentGroup,
	UrlTree,
} from '@angular/router';

import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Subscription } from 'rxjs';

@Component({
	selector: 'hyr-agency-applications-list-v2',
	templateUrl: './agency-applications-list-v2.component.html',
	styleUrls: ['./agency-applications-list-v2.component.scss'],
})
export class AgencyApplicationsListV2Component implements OnInit, OnDestroy {
	jobInfo: { jobId: string; jobTitle: string; id: string } | undefined;
	agencyCandidateProtectedWorkFlow = false;
	activeComponent = 'applications';
	routing = [
		{
			route: 'agency-candidates',
			label: 'agency_candidates',
		},
		{
			route: 'applications',
			label: 'agency_applications',
		},
	];
	websiteSettings!: WebsiteSettings;
	activeId!: string;
	routerEvent!: Subscription;
	constructor(
		private location: Location,
		public agencyService: AgencyService,
		private router: Router,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		public activatedRoute: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getParams(this.router.url);
		this.routerEvent = this.router.events.subscribe(event => {
			if (event instanceof NavigationEnd) {
				this.getParams(event.url);
			}
		});
		this.loadWebsiteSettings();
	}

	getParams(url: string): void {
		const tree: UrlTree = this.router.parseUrl(url);
		const segmentsGroup: UrlSegmentGroup = tree.root.children[PRIMARY_OUTLET];
		const segments: UrlSegment[] = segmentsGroup.segments;
		const lastSegment = segments.slice(-1)[0];
		this.activeId = lastSegment.path;
		if (lastSegment?.parameters.jobId && lastSegment?.parameters?.jobTitle && lastSegment?.parameters?.id) {
			this.jobInfo = {
				jobId: lastSegment?.parameters.jobId,
				jobTitle: lastSegment.parameters.jobTitle,
				id: lastSegment?.parameters?.id,
			};
		}
	}

	loadWebsiteSettings() {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((website: WebsiteSettings) => {
			this.websiteSettings = website;
			this.agencyCandidateProtectedWorkFlow = website.apply_new_agency_work_flow;
		});
	}

	goBack(): void {
		this.location.back();
	}

	redirectToJobDetails(): void {
		this.router.navigate(['agency/job-details/' + this.jobInfo?.jobId]);
	}

	ngOnDestroy(): void {
		this.routerEvent?.unsubscribe();
	}
}
