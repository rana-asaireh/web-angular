import { Component, OnInit } from '@angular/core';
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

	constructor(private currentUserService: CurrentUserService, private agencyService: AgencyService) {}

	ngOnInit(): void {
		this.agency = (this.currentUserService.getUserData().user as any) as Agency; // fix this
		this.getAgencyStatistics();
	}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
	}

	getAgencyStatistics(): void {
		this.agencyService.getAgencyStatistics().subscribe(data => {
			this.agencyStatistics = data;
		});
	}
}
