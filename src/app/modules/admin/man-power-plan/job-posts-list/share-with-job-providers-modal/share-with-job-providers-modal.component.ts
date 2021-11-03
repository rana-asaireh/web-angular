import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ExternalShare } from '@shared/models/job-post.model';
import { JobPostingServiceGetModel, ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { JobPostListService } from '../job-post-list.service';

@Component({
	selector: 'hyr-share-with-job-providers-modal',
	templateUrl: './share-with-job-providers-modal.component.html',
	styleUrls: ['./share-with-job-providers-modal.component.scss'],
})
export class ShareWithJobProvidersModalComponent implements OnInit {
	@Input() jobPostId = '';
	@Input() jobExternalShares: ExternalShare[] | undefined;

	formGroup: FormGroup = new FormGroup({});
	jobPostingServices: JobPostingServiceGetModel[] = [];
	checkboxes: Checkbox[] = [];
	showErrorMsg = false;
	isLoading = false;

	constructor(
		public activeModal: NgbActiveModal,
		private jobPostListService: JobPostListService,
		private inputGeneratorService: InputsGeneratorService,
		public translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getJobPostingProviders();
	}

	getJobPostingProviders(): void {
		this.jobPostListService.getJobPostingProviders().subscribe(data => {
			this.jobPostingServices = data;
			this.addJobPostingServicesToForm(this.jobPostingServices);
		});
	}

	addJobPostingServicesToForm(jobPostingServices: JobPostingServiceGetModel[]): void {
		jobPostingServices.forEach(jobPostingService => {
			if (this.jobExternalShares) {
				// set latest share date if shared before
				const lastShare = this.jobExternalShares.find(
					externalShare => externalShare.with === jobPostingService.name,
				);
				if (lastShare) {
					jobPostingService.latest_share_at = lastShare.at;
				}
			}
			const checkbox = new Checkbox({
				key: jobPostingService._id,
				label: jobPostingService.name,
				value: false,
				config: {
					hideTopLabel: true,
					withImage: true,
					imageSrc: `/assets/job-posting-services-icons/${jobPostingService.icon}.png`,
					isCard: true,
					classes: 'benefit-box',
				},
			});
			this.checkboxes.push(checkbox);
			this.formGroup.addControl(checkbox.key, this.inputGeneratorService.generateFormControl(checkbox));
		});
	}

	checkboxUpdated(event: any): void {
		if (event.control.value) {
			this.showErrorMsg = false;
		}
	}

	onShareClicked(): void {
		const selectedServices = Object.entries(this.formGroup.value)
			.filter(([, value]) => value)
			.map(([key]) => key);
		this.showErrorMsg = !selectedServices.length;
		if (selectedServices.length) {
			this.isLoading = true;
			const selectedServicesNames = this.jobPostingServices
				.filter(service => selectedServices.includes(service._id))
				.map(service => {
					return { name: service.name };
				});
			const payload = this.formatShareJobPayload(this.jobPostId, selectedServicesNames);
			if (this.jobExternalShares && this.jobExternalShares.length) {
				// reShare
				this.reShareJobPost(payload);
			} else {
				this.shareJobPost(payload);
			}
		}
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
