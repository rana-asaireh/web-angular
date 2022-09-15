import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
@Component({
	selector: 'hyr-job-list-item',
	templateUrl: './job-list-item.component.html',
	styleUrls: ['./job-list-item.component.scss'],
})
export class JobListItemComponent implements OnInit {
	@Input() jobPost: any;
	@Input() isPublic = false;
	isAllShareOptionsOff = false;
	isLoggedIn = false;
	constructor(
		private modalService: NgbModal,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.checkSharingOptions();
	}

	openSocialSharePopup(): void {
		const modal = this.modalService.open(SocialButtonsComponent);
		modal.componentInstance.url = `${window.location.origin}/jobs/details/${this.jobPost._id}`;
		modal.result.then(() => {}).catch(() => {});
	}

	checkSharingOptions(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			const {
				show_facebook_icon,
				show_twitter_icon,
				show_whatsapp_icon,
				show_linkedIn_icon, // eslint-disable-line  @typescript-eslint/naming-convention
				show_email_icon,
			} = data.social_media;
			if (
				!show_facebook_icon &&
				!show_twitter_icon &&
				!show_whatsapp_icon &&
				!show_linkedIn_icon && // eslint-disable-line  @typescript-eslint/naming-convention
				(!show_email_icon || !this.currentUserService.isCurrentUserLoggedIn())
			) {
				this.isAllShareOptionsOff = true;
			}
		});
	}
}
