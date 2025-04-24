import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserSettingsService } from './user-settings.service';
import { UserSettingsTabItem } from './user-settings.models';
@Component({
	selector: 'hyr-user-settings',
	templateUrl: './user-settings.component.html',
	styleUrls: ['./user-settings.component.scss'],
})
export class UserSettingsComponent implements OnInit {
	tabs: UserSettingsTabItem[] = [];

	constructor(public router: Router, private userSettingsService: UserSettingsService) {}

	ngOnInit(): void {
		this.tabs = this.userSettingsService.getUserSettingsTabs();
	}

	get activeTabId(): string {
		return this.router.url.split('?')[0];
	}
}
