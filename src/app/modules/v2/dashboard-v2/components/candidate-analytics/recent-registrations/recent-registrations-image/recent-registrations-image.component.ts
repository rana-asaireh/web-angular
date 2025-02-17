import { Component, Input } from '@angular/core';
import { Hit } from '@shared/models/elastic.model';

@Component({
	selector: 'hyr-recent-registrations-image',
	templateUrl: './recent-registrations-image.component.html',
	styleUrls: ['./recent-registrations-image.component.scss'],
})
export class RecentRegistrationsImageComponent {
	@Input() user?: Hit;
	defaultIconConfig = {
		value: 'ri-user-2-fill',
		size: 'fs-20',
		color: 'text-primary',
		fontWeight: 'font-weight-bolder',
		backgroundColor: 'bg-primary-100',
	};
}
