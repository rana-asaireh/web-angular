import { Component, Input } from '@angular/core';
import { InviewsSubscription } from '@shared/models/inviews.model';

@Component({
	selector: 'hyr-inviews-subscription-header',
	templateUrl: './inviews-subscription-header.component.html',
	styleUrls: ['./inviews-subscription-header.component.scss'],
})
export class InviewsSubscriptionHeaderComponent {
	@Input() subscription: InviewsSubscription | undefined;
	constructor() {}
}
