import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { SuggestedJobItem } from '@shared/models/suggested-jobs.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-suggested-job-item',
	templateUrl: './suggested-job-item.component.html',
	styleUrls: ['./suggested-job-item.component.scss'],
})
export class SuggestedJobItemComponent implements OnInit {
	@Input() suggestedJobItem!: SuggestedJobItem;
	@Input() WebsiteSettings!: WebsiteSettings;
	jobPost!: JobPostGETModel;
	isAllShareOptionsOff = false;
	currentUserLanguage = '';

	constructor(
		private modalService: NgbModal,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.jobPost = this.suggestedJobItem.job_post;
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.isAllShareOptionsOff = this.websiteSettingsService.isAllSharingOptionsOff(settings);
		});
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	openSocialSharePopup(event: MouseEvent): void {
		event.stopPropagation();
		const modal = this.modalService.open(SocialButtonsComponent);
		modal.componentInstance.url = `${window.location.origin}/jobs/details/${this.jobPost._id}`;
		modal.componentInstance.jobPostId = this.jobPost._id;
		modal.result.then(() => {}).catch(() => {});
	}
}
