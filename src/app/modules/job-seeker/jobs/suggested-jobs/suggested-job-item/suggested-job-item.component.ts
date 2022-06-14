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
	allTrue = false;
	constructor(
		private modalService: NgbModal,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.jobPost = this.suggestedJobItem.job_post;
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			const toBeExcluded = ['show_email_icon', 'show_gulf_icon'];
			const social = data.social_media;
			Object.keys(social)
				.filter(key => toBeExcluded.includes(key))
				.forEach(key => delete social[key]);
			this.allTrue = Object.values(social).every(val => val === false);
		});
	}

	openSocialSharePopup(): void {
		const modal = this.modalService.open(SocialButtonsComponent);
		modal.componentInstance.url = `${window.location.origin}/jobs/details/${this.jobPost._id}`;
		modal.result.then(() => {}).catch(() => {});
	}
}
