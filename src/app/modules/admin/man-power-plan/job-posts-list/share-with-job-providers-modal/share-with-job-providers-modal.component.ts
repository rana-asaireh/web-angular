import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ExternalShare } from '@shared/models/job-post.model';
import { JobPostingServiceGetModel, ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { JobPostListService } from '../job-post-list.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';

@Component({
	selector: 'hyr-share-with-job-providers-modal',
	templateUrl: './share-with-job-providers-modal.component.html',
	styleUrls: ['./share-with-job-providers-modal.component.scss'],
})
export class ShareWithJobProvidersModalComponent implements OnInit {
	@Input() jobPostId = '';
	@Input() jobExternalShares: ExternalShare[] | undefined;
	form: FormGroup = new FormGroup({});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: '',
		placeholder: 'man_power_plan.email',
		validation: { email: true },
	});
	formGroup: FormGroup = new FormGroup({});
	jobPostingServices: JobPostingServiceGetModel[] = [];
	isLoading = false;

	constructor(
		public activeModal: NgbActiveModal,
		private jobPostListService: JobPostListService,
		public translateService: TranslateService,
		private modalService: NgbModal,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.getJobPostingProviders();
		this.form.addControl('email', new FormControl(''));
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
				if (this.jobExternalShares?.length) {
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
		console.log(this.jobPostId);
		this.jobPostListService
			.shareJobViaEmail({ email: this.form.controls.email.value, jobId: this.jobPostId })
			.subscribe(() => {
				this.toastService.show(this.translateService.instant('others.share_via_email_msg'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.activeModal.dismiss();
			});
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

	getLatestShare(service: JobPostingServiceGetModel): string | Date {
		return this.jobExternalShares?.find(share => share.with === service.name)?.at || '';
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
