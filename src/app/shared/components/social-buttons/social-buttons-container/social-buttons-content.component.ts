import { Component, ContentChild, Input, OnInit, TemplateRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SocialMediaSettings } from '@shared/models/social-media-settings';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPostListService } from '../../../../modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { APPLICATIONS_SOURCE, SOCIAL_BUTTONS_URL } from '@shared/constants/jobs';

@Component({
	selector: 'hyr-social-buttons-content',
	templateUrl: './social-buttons-content.component.html',
	styleUrls: ['./social-buttons-content.component.scss'],
})
export class SocialButtonsContentComponent implements OnInit {
	@Input() url = '';
	@Input() jobPostId = '';
	@ContentChild('socialItemsTemplate') itemTemplateRef!: TemplateRef<any>;
	formGroup = new FormGroup({});
	socialMediaSettings: SocialMediaSettings = {
		show_facebook_icon: false,
		show_twitter_icon: false,
		show_whatsapp_icon: false,
		show_linkedIn_icon: false,
		show_email_icon: false,
		show_gulf_icon: false,
	};
	isLoggedIn = false;
	isLoading = false;
	SOCIAL_BUTTONS_URL = SOCIAL_BUTTONS_URL;
	APPLICATIONS_SOURCE = APPLICATIONS_SOURCE;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		public activeModal: NgbActiveModal,
		public translateService: TranslateService,
		public currentUserService: CurrentUserService,
		private toastService: ToastService,
		private jobPostListService: JobPostListService,
	) {}
	isAllShareOptionsOff = false;

	copyLinkInput: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: '',
		label: '',
		config: {
			hideTopLabel: true,
			isDisabled: true,
		},
	};

	email: DynamicInput = {
		key: 'email',
		placeholder: 'man_power_plan.email',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: '',
		validations: {
			exists: true,
		},
		config: { hideTopLabel: true },
	};
	ngOnInit(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.socialMediaSettings = websiteSettings.social_media;
		this.isAllShareOptionsOff = this.websiteSettingsService.isAllSharingOptionsOff();

		this.copyLinkInput.answer = [this.url];
		this.isLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
	}
	onSocialIconClicked({ href, source }: { href: string; source: string }): void {
		const encodedURL = encodeURIComponent(`${this.url}?source=${source}`);
		window.open(`${href}${encodedURL}`, '_blank');
	}
	onEmailShareClicked(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.invalid) {
			return;
		}
		this.isLoading = true;
		this.jobPostListService
			.shareJobViaEmail({ email: (this.formGroup.controls.email.value as string).trim(), jobId: this.jobPostId })
			.subscribe(
				() => {
					this.toastService.show(this.translateService.instant('others.share_via_email_msg'), {
						classname: 'bg-success text-light',
					});
					this.activeModal.dismiss();
				},
				() => {
					this.isLoading = false;
				},
			);
	}
}
