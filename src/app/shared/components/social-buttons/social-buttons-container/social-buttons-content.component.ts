import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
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
	@Input() jobPostId = '';
	formGroup = new FormGroup({});
	socialMediaSettings: SocialMediaSettings = {
		show_facebook_icon: false,
		show_twitter_icon: false,
		show_whatsapp_icon: false,
		show_linkedIn_icon: false,
		show_email_icon: false,
		show_gulf_icon: false,
	};
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		public activeModal: NgbActiveModal,
		public translateService: TranslateService,
	) {}

	copyLinkInput: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: '',
		label: '',
		config: {
			hideTopLabel: true,
			isDisabled: true,
		},
	};
	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			this.socialMediaSettings = data.social_media;
		});
		this.copyLinkInput.answer = [this.url];
	}
	onSocialIconClicked(href: string): void {
		window.open(href + this.url, '_blank');
	}
}
