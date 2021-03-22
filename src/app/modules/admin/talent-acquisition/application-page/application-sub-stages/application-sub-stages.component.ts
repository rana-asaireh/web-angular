import { Component, Input, OnInit } from '@angular/core';
import { Profile } from '@shared/models/profile.model';

@Component({
	selector: 'hyr-application-sub-stages',
	templateUrl: './application-sub-stages.component.html',
	styleUrls: ['./application-sub-stages.component.scss'],
})
export class ApplicationSubStagesComponent implements OnInit {
	constructor() {}

	@Input() fields: Profile | undefined;
	@Input() applicationId = '';
	activeTab = 'team_feeds';

	ngOnInit(): void {}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
	}
}
