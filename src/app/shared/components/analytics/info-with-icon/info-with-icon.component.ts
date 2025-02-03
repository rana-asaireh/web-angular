import { Component, Input } from '@angular/core';
import { InfoWithIconCardData } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-info-with-icon',
	templateUrl: './info-with-icon.component.html',
	styleUrls: ['./info-with-icon.component.scss'],
})
export class InfoWithIconComponent {
	//TODO:: Add support for this component on integration
	@Input() info?: InfoWithIconCardData;
}
