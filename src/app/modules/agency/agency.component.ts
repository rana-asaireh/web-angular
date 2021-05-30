import { Component, OnInit } from '@angular/core';
import { Agency } from '@shared/models/agency.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-agency',
	templateUrl: './agency.component.html',
	styleUrls: ['./agency.component.scss'],
})
export class AgencyComponent implements OnInit {
	constructor(private currentUserService: CurrentUserService) {}

	agency!: Agency;
	activeTab = 'shared_jobs';

	ngOnInit(): void {
		this.agency = (this.currentUserService.getUserData().user as any) as Agency; // fix this
	}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
	}
}
