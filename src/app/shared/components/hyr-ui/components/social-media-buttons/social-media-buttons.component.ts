import { Component, Input, OnInit } from '@angular/core';
import { PROFILE_SOCIAL_MEDIA } from '@shared/constants/general';
import { Profile } from '@shared/models/profile.model';
import { getClickableLink } from '@shared/utilities/url';

@Component({
	selector: 'hyr-social-media-buttons',
	templateUrl: './social-media-buttons.component.html',
	styleUrls: ['./social-media-buttons.component.scss'],
})
export class SocialMediaButtonsComponent implements OnInit {
	@Input() profile!: Profile;

	socialMedia: { key: string; icon: string; value: string }[] = [];
	getClickableLink = getClickableLink;

	ngOnInit(): void {
		this.getFilledSocialMedia();
	}

	getFilledSocialMedia(): void {
		this.socialMedia = [];
		Object.values(PROFILE_SOCIAL_MEDIA).forEach(social => {
			if (this.profile?.[social.key]) {
				this.socialMedia.push({ ...social, value: this.profile?.[social.key] });
			}
		});
	}
}
