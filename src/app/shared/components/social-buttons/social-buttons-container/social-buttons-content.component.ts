import { Component, Input, OnInit } from '@angular/core';
import { SocialMediaSettings } from '@shared/models/social-media-settings';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
@Component({
	selector: 'hyr-social-buttons-content',
	templateUrl: './social-buttons-content.component.html',
	styleUrls: ['./social-buttons-content.component.scss'],
})
export class SocialButtonsContentComponent implements OnInit {
	@Input() url = '';
	socialMediaSettings: SocialMediaSettings = {
		show_facebook_icon: false,
		show_twitter_icon: false,
		show_whatsapp_icon: false,
		show_linkedIn_icon: false,
		show_email_icon: false,
		show_gulf_icon: false,
	};
	constructor(private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			this.socialMediaSettings = data.social_media;
		});
	}
}
