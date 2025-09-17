import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ExternalShare } from '@shared/models/job-post.model';
import { JobPostingServiceGetModel, ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { JobPostListService } from '../job-post-list.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SocialMediaSettings } from '@shared/models/social-media-settings';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { LINKEDIN_SERVICE_ACTIONS, LINKEDIN_SERVICE_NAME } from '@shared/constants/job-posting-service';

@Component({
	selector: 'hyr-share-with-job-providers-modal',
	templateUrl: './share-with-job-providers-modal.component.html',
	styleUrls: ['./share-with-job-providers-modal.component.scss'],
})
export class ShareWithJobProvidersModalComponent implements OnInit {
	@Input() jobPost!: JobPost;
	@Input() jobExternalShares: ExternalShare[] | undefined;
	jobPostId = '';
	jobPostingServices: JobPostingServiceGetModel[] = [];
	isLoading = false;
	isJobPostPublished = false;
	currentUserLanguage = '';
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
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.jobPostId = this.jobPost._id;
		this.isJobPostPublished = this.jobPost?.linkedin_integration?.status === LINKEDIN_SERVICE_ACTIONS.PUBLISHED;
		this.getJobPostingProviders();
		this.socialMediaSettings = this.websiteSettingsService.getWebsiteSettings().social_media;
	}

	getJobPostingProviders(): void {
		this.jobPostListService.getJobPostingProviders().subscribe(data => {
			this.modifyLinkedIn({ jobPostingServices: data });
			this.jobPostingServices = data;
		});
	}

	modifyLinkedIn({ jobPostingServices }: { jobPostingServices: JobPostingServiceGetModel[] }): void {
		const linkedInService = jobPostingServices?.find(service => service.name === 'LinkedIn');
		if (linkedInService && this.jobPost?.linkedin_integration?.status === 'published') {
			linkedInService.icon = 'linkedin-icon-paused';
		}
	}

	onShareClicked(name: string): void {
		if (name === LINKEDIN_SERVICE_NAME) {
			this.actionViaLinkedIn();
			return;
		}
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

	actionViaLinkedIn(): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			this.isJobPostPublished
				? 'man_power_plan.pause_with_job_posting_services_confirmation'
				: 'man_power_plan.share_with_job_posting_services_confirmation',
		);
		modal.componentInstance.header = this.isJobPostPublished
			? 'man_power_plan.pause_with_job_posting_services'
			: 'man_power_plan.share_with_job_posting_services';
		modal.componentInstance.confirmationType = 'submit';
		modal.result
			.then(() => {
				const payload = {
					job_post: this.jobPostId,
					status: this.isJobPostPublished
						? LINKEDIN_SERVICE_ACTIONS.PAUSED
						: LINKEDIN_SERVICE_ACTIONS.PUBLISHED,
				};

				this.jobPostListService.actionViaLinkedIn({ jobPostId: this.jobPostId, payload }).subscribe(() => {
					this.toastService.showToastMessage({
						message: this.translateService.instant(
							this.isJobPostPublished
								? 'man_power_plan.job_post_paused_on_linkedin_successfully'
								: 'man_power_plan.job_post_published_on_linkedin_successfully',
						),
					});
					this.activeModal.close();
				});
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
		return window.location.origin + '/jobs/details/' + this.jobPostId;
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
