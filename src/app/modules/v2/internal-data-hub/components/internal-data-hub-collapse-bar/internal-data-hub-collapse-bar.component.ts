import { Component, Input, OnInit } from '@angular/core';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JobSeeker } from '@shared/models/applicant';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { InternalDataHubFormFetcherService } from '../../services/internal-data-hub-form-fetcher.service';

@Component({
	selector: 'hyr-internal-data-hub-collapse-bar',
	templateUrl: './internal-data-hub-collapse-bar.component.html',
	styleUrls: ['./internal-data-hub-collapse-bar.component.scss'],
})
export class InternalDataHubCollapseBarComponent implements OnInit {
	@Input() websiteSettings!: WebsiteSettings;
	@Input() profile!: JobSeeker;
	canViewInternalDataHubDetails = false;
	internalDatabaseSectionCollapsed = true;

	constructor(
		private currentUserService: CurrentUserService,
		public internalDataHubFormFetcherService: InternalDataHubFormFetcherService,
	) {}

	ngOnInit(): void {
		this.initializePermissions();
	}

	initializePermissions(): void {
		this.canViewInternalDataHubDetails = this.currentUserService.hasPermission(
			ADMIN_ROLES.INTERNAL_DATA_HUB_VIEW_DETAILS,
		);
	}
}
