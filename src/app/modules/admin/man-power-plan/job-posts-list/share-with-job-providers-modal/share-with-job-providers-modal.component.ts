import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ExternalShare } from '@shared/models/job-post.model';
import { JobPostingServiceGetModel, ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { JobPostListService } from '../job-post-list.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { SocialMediaSettings } from '@shared/models/social-media-settings';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-share-with-job-providers-modal',
	templateUrl: './share-with-job-providers-modal.component.html',
	styleUrls: ['./share-with-job-providers-modal.component.scss'],
})
export class ShareWithJobProvidersModalComponent implements OnInit {
	@Input() jobPostId = '';
	@Input() jobExternalShares: ExternalShare[] | undefined;
	form: FormGroup = new FormGroup({});
	email: DynamicInput = {
		key: 'email',
		placeholder: 'man_power_plan.email',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: '',
		validations: {
			exists: true,
		},
	};
	formGroup: FormGroup = new FormGroup({});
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
	isAllShareOptionsOff = false;
	constructor(
		public activeModal: NgbActiveModal,
		private jobPostListService: JobPostListService,
		public translateService: TranslateService,
		private modalService: NgbModal,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getJobPostingProviders();
		this.checkSharingOptions();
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

	onEmailShareClicked(): void {
		this.form.markAllAsTouched();
		if (this.form.invalid) {
			return;
		}
		this.isLoading = true;
		this.jobPostListService
			.shareJobViaEmail({ email: this.form.controls.email.value, jobId: this.jobPostId })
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
	checkSharingOptions(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			this.socialMediaSettings = data.social_media;
			const { show_facebook_icon, show_twitter_icon, show_whatsapp_icon, show_linkedIn_icon } = data.social_media; // eslint-disable-line  @typescript-eslint/naming-convention
			if (!show_facebook_icon && !show_twitter_icon && !show_whatsapp_icon && !show_linkedIn_icon) {
				this.isAllShareOptionsOff = true;
			}
		});
	}
}
