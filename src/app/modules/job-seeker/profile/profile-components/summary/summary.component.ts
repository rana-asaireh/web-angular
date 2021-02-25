import { Component } from '@angular/core';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';

@Component({
	selector: 'hyr-summary',
	templateUrl: './summary.component.html',
	styleUrls: ['./summary.component.scss'],
})
export class SummaryComponent extends ProfileBaseComponent {
	schema = {
		summary: { existed: false, type: 'text' },
	};
}
