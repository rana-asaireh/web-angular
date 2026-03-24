import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { SubscriptionExpiry } from '@shared/models/subscription-expiry.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SubscriptionExpiryService } from '@shared/services/subscription-expiry/subscription-expiry.service';
import { getDifferenceInDays } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-subscription-expiry',
	templateUrl: './subscription-expiry.component.html',
	styleUrls: ['./subscription-expiry.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubscriptionExpiryComponent implements OnInit {
	subscriptionExpiry?: SubscriptionExpiry;
	shouldDisplayBanner = false;
	daysRemaining?: number;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private subscriptionExpiryService: SubscriptionExpiryService,
	) {}

	ngOnInit(): void {
		this.initializeBannerState();
	}

	private initializeBannerState(): void {
		const settings = this.websiteSettingsService.getWebsiteSettings();
		this.subscriptionExpiry = settings?.subscription_expiry;
		this.shouldDisplayBanner = this.subscriptionExpiryService.shouldShowSubscriptionExpiry(this.subscriptionExpiry);
		if (this.shouldDisplayBanner && this.subscriptionExpiry?.end_date) {
			this.daysRemaining = getDifferenceInDays({
				date1: new Date(),
				date2: new Date(this.subscriptionExpiry.end_date),
				withNegative: true,
			});
		}
	}
}
