import { Component } from '@angular/core';
import { MaintenanceBannerService } from '@modules/v2/alerts/services/maintenance-banner.service';

@Component({
	selector: 'hyr-maintenance-banner',
	templateUrl: './maintenance-banner.component.html',
	styleUrls: ['./maintenance-banner.component.scss'],
})
export class MaintenanceBannerComponent {
	constructor(public maintenanceBannerService: MaintenanceBannerService) {}
}
