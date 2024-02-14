import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { InviewsSubscription } from '@shared/models/inviews.model';
import { InviewsService } from '../services/inviews.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-inviews-subscription-header',
	templateUrl: './inviews-subscription-header.component.html',
	styleUrls: ['./inviews-subscription-header.component.scss'],
})
export class InviewsSubscriptionHeaderComponent implements OnChanges, OnInit {
	@Input() subscription: InviewsSubscription | undefined;
	subscriptionClass = '';
	expired = false;
	document = document;
	currentLanguage = '';

	constructor(private inviewsService: InviewsService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.getCurrentLang();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.subscription?.currentValue) {
			this.changeBackgroundClass();
		}
	}

	changeBackgroundClass(): void {
		if (this.subscription) {
			const timeToEnd = this.timeBetweenTwoDates();
			this.subscriptionClass = 'bg-subscription-active';

			if (
				(this.subscription.days !== 0 && timeToEnd < this.subscription.days / 3) ||
				(this.subscription.no_of_credits !== 0 &&
					this.subscription.no_of_credits / 3 < this.subscription.used_credits)
			) {
				this.subscriptionClass = 'bg-subscription-nocredit';
			}
			if (
				this.subscription?.status === 'NOT_ACTIVE' ||
				!this.inviewsService.checkSubscription(this.subscription)
			) {
				this.expired = true;
				this.subscriptionClass = 'bg-subscription-expire';
			}
		}
	}

	timeBetweenTwoDates(): number {
		if (this.subscription?.end_date) {
			const date1 = new Date();
			const date2 = new Date(this.subscription.end_date);
			return (date2.getTime() - date1.getTime()) / 86400000;
		}
		return 999999999;
	}

	getCurrentLang() {
		this.currentLanguage = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}
}
