import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { SubscriptionExpiry } from '@shared/models/subscription-expiry.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SubscriptionExpiryService } from '@shared/services/subscription-expiry/subscription-expiry.service';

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
			this.daysRemaining = this.calculateDaysDifference(this.subscriptionExpiry.end_date);
		}
	}

	private calculateDaysDifference(endDate: string): number | undefined {
		const today = new Date();
		const expiryDate = new Date(endDate);
		if (Number.isNaN(expiryDate.getTime())) {
			return undefined;
		}
		const normalizedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
		const normalizedExpiry = new Date(expiryDate.getFullYear(), expiryDate.getMonth(), expiryDate.getDate());
		const diffInMilliseconds = normalizedExpiry.getTime() - normalizedToday.getTime();
		const diffInDays = Math.floor(diffInMilliseconds / 86400000);
		return Number.isNaN(diffInDays) ? undefined : diffInDays;
	}
}
