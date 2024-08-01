import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SocialMediaSettings } from '@shared/models/social-media-settings';
import { CopyText } from '@shared/models/copy-text.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { APPLICATIONS_SOURCE, SOCIAL_BUTTONS_URL } from '@shared/constants/jobs';
@Component({
	selector: 'hyr-social-buttons-content',
	templateUrl: './social-buttons-content.component.html',
	styleUrls: ['./social-buttons-content.component.scss'],
})
export class SocialButtonsContentComponent implements OnInit {
	@Input() url = '';
	@Input() jobPostId = '';
	form: FormGroup = new FormGroup({});
	isLoading = false;
	isLoggedIn = false;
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
	socialMediaSettings: SocialMediaSettings = {
		show_facebook_icon: false,
		show_twitter_icon: false,
		show_whatsapp_icon: false,
		show_linkedIn_icon: false,
		show_email_icon: false,
		show_gulf_icon: false,
	};
	copyLink!: CopyText;
	SOCIAL_BUTTONS_URL = SOCIAL_BUTTONS_URL;
	APPLICATIONS_SOURCE = APPLICATIONS_SOURCE;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		public activeModal: NgbActiveModal,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.socialMediaSettings = this.websiteSettingsService.getWebsiteSettings().social_media;
		this.isLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.copyLink = {
			text: this.url,
			msg: { error: 'settings.unable_to_copy_link', success: 'settings.copied' },
		};
	}
	onEmailShareClicked(): void {
		this.form.markAllAsTouched();
		if (this.form.invalid) {
			return;
		}
		this.isLoading = true;
		this.jobPostListService
			.shareJobViaEmail({ email: (this.form.controls.email.value as string).trim(), jobId: this.jobPostId })
			.subscribe(
				() => {
					this.toastService.show(this.translateService.instant('others.share_via_email_msg'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.activeModal.dismiss();
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	onSocialIconClicked({ href, source }: { href: string; source: string }): void {
		const encodedURL = encodeURIComponent(`${this.url}?source=${source}`);
		window.open(`${href}${encodedURL}`, '_blank');
	}
}
