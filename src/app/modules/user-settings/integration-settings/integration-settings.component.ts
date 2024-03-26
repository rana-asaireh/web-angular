import { Component, OnInit } from '@angular/core';
import { User } from '@shared/models/user.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { UsersService } from '../../admin/users/services/users.service';

@Component({
	selector: 'hyr-integration-settings',
	templateUrl: './integration-settings.component.html',
	styleUrls: ['./integration-settings.component.scss'],
})
export class IntegrationSettingsComponent implements OnInit {
	user!: User;
	websiteSettings!: WebsiteSettings;
	constructor(private usersService: UsersService, private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.loadData();
	}

	loadData(): void {
		this.usersService.getMyProfile().subscribe((user: User) => {
			this.user = user;
		});
	}
}
