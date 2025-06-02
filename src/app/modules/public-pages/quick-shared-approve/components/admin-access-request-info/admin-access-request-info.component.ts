import { Component, Input } from '@angular/core';
import { AdminAccessRequest } from '@modules/v2/admin-access-requests/models/admin-access-request.model';

@Component({
	selector: 'hyr-admin-access-request-info',
	templateUrl: './admin-access-request-info.component.html',
	styleUrls: ['./admin-access-request-info.component.scss'],
})
export class AdminAccessRequestInfoComponent {
	@Input() adminAccessRequest!: AdminAccessRequest;
}
