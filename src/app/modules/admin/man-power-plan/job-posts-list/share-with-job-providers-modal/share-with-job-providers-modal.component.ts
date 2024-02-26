import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ExternalShare } from '@shared/models/job-post.model';
import { JobPostingServiceGetModel, ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { JobPostListService } from '../job-post-list.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { SocialMediaSettings } from '@shared/models/social-media-settings';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { getAlpha } from '@shared/utilities/url';

@Component({
	selector: 'hyr-share-with-job-providers-modal',
	templateUrl: './share-with-job-providers-modal.component.html',
	styleUrls: ['./share-with-job-providers-modal.component.scss'],
})
export class ShareWithJobProvidersModalComponent implements OnInit {
	@Input() jobPostId = '';
	@Input() jobExternalShares: ExternalShare[] | undefined;
	jobPostingServices: JobPostingServiceGetModel[] = [];
	isLoading = false;
	socialMediaSettings: SocialMediaSettings = {
		show_facebook_icon: false,
		show_twitter_icon: false,
		show_whatsapp_icon: false,
		show_linkedIn_icon: false,
		show_email_icon: false,
		show_gulf_icon: false,
	};
	modalSchema: ModalWrapper = { title: 'man_power_plan.share', isSubmitButtonShown: false };

	constructor(
		public activeModal: NgbActiveModal,
		private jobPostListService: JobPostListService,
		public translateService: TranslateService,
		private modalService: NgbModal,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getJobPostingProviders();
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.socialMediaSettings = settings.social_media;
		});
	}

	getJobPostingProviders(): void {
		this.jobPostListService.getJobPostingProviders().subscribe(data => {
			this.jobPostingServices = data;
		});
	}

	onShareClicked(name: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'man_power_plan.share_with_job_posting_services_confirmation',
		);
		modal.componentInstance.header = 'man_power_plan.share_with_job_posting_services';
		modal.componentInstance.confirmationType = 'submit';
		modal.result
			.then(() => {
				const payload = this.formatShareJobPayload(this.jobPostId, [{ name }]);
				if (
					this.jobExternalShares?.length &&
					this.getLatestShare({ name } as JobPostingServiceGetModel)?.action !== 'undo'
				) {
					// reShare
					this.reShareJobPost(payload);
				} else {
					this.shareJobPost(payload);
				}
			})
			.catch(() => {});
	}

	formatShareJobPayload(jobPostId: string, selectedServices: { name: string }[]): ShareJobRequestModel[] {
		return [
			{
				job_post: jobPostId,
				job_posting_services: selectedServices,
			},
		];
	}

	shareJobPost(payload: ShareJobRequestModel[]): void {
		this.isLoading = true;
		this.jobPostListService.shareWithJobPostingProviders(payload).subscribe(
			data => {
				this.isLoading = false;
				this.activeModal.close(data);
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	get url(): string {
		return window.location.origin + getAlpha() + '/jobs/details/' + this.jobPostId;
	}

	getLatestShare(service: JobPostingServiceGetModel): ExternalShare | undefined {
		return this.jobExternalShares
			?.filter(share => share.with === service.name)
			.sort((dateA, dateB) => new Date(dateB.at).getTime() - new Date(dateA.at).getTime())?.[0];
	}

	reShareJobPost(payload: ShareJobRequestModel[]): void {
		this.jobPostListService.reShareWithJobPostingProviders(payload).subscribe(
			data => {
				this.isLoading = false;
				this.activeModal.close(data);
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
