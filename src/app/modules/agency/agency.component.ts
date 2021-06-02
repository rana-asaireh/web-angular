import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Agency, AgencyStatistics } from '@shared/models/agency.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { AgencyService } from './service/agency.service';

@Component({
	selector: 'hyr-agency',
	templateUrl: './agency.component.html',
	styleUrls: ['./agency.component.scss'],
})
export class AgencyComponent implements OnInit {
	agency!: Agency;
	activeTab = 'shared_jobs';
	agencyStatistics!: AgencyStatistics;

	constructor(
		private currentUserService: CurrentUserService,
		private agencyService: AgencyService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.agency = (this.currentUserService.getUserData().user as any) as Agency;
		this.getAgencyStatistics();
		this.setActiveTab();
	}

	setActiveTab(): void {
		const currentRoute = this.router.url;
		if (currentRoute.includes('shared_jobs')) {
			this.activeTab = 'shared_jobs';
		} else if (currentRoute.includes('shared_applications')) {
			this.activeTab = 'shared_applications';
		} else {
			this.activeTab = 'shared_jobs';
		}
	}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { 'selected-tab': tabId },
			queryParamsHandling: 'merge',
		});
	}

	getAgencyStatistics(): void {
		this.agencyService.getAgencyStatistics().subscribe(data => {
			this.agencyStatistics = data;
		});
	}
}
