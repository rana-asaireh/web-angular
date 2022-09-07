import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { SuggestedJobItem } from '@shared/models/suggested-jobs.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-suggested-job-item',
	templateUrl: './suggested-job-item.component.html',
	styleUrls: ['./suggested-job-item.component.scss'],
})
export class SuggestedJobItemComponent implements OnInit {
	@Input() suggestedJobItem!: SuggestedJobItem;
	jobPost!: JobPostGETModel;
	isAllShareOptionsOff = false;
	constructor(
		private modalService: NgbModal,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.jobPost = this.suggestedJobItem.job_post;
		this.checkSharingOptions();
	}

	openSocialSharePopup(): void {
		const modal = this.modalService.open(SocialButtonsComponent);
		modal.componentInstance.url = `${window.location.origin}/jobs/details/${this.jobPost._id}`;
		modal.result.then(() => {}).catch(() => {});
	}

	checkSharingOptions(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			const { show_facebook_icon, show_twitter_icon, show_whatsapp_icon, show_linkedIn_icon } = data.social_media; // eslint-disable-line  @typescript-eslint/naming-convention
			if (!show_facebook_icon && !show_twitter_icon && !show_whatsapp_icon && !show_linkedIn_icon) {
				// eslint-disable-line  @typescript-eslint/naming-convention
				this.isAllShareOptionsOff = true;
			}
		});
	}
}
