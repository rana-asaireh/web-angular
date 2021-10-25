import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostingService, ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { JobPostListService } from '../job-post-list.service';

@Component({
	selector: 'hyr-share-with-job-providers-modal',
	templateUrl: './share-with-job-providers-modal.component.html',
	styleUrls: ['./share-with-job-providers-modal.component.scss'],
})
export class ShareWithJobProvidersModalComponent implements OnInit {
	@Input() jobPostId = '';
	formGroup: FormGroup = new FormGroup({});
	jobPostingServices: JobPostingService[] = [];
	checkboxes: Checkbox[] = [];
	showErrorMsg = false;

	constructor(
		public activeModal: NgbActiveModal,
		private jobPostListService: JobPostListService,
		private inputGeneratorService: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		this.getJobPostingServices();
	}

	getJobPostingServices(): void {
		this.jobPostListService.getJobPostingServices().subscribe(data => {
			this.jobPostingServices = data;
			this.addJobPostingServicesToForm(this.jobPostingServices);
		});
	}

	addJobPostingServicesToForm(jobPostingServices: JobPostingService[]): void {
		jobPostingServices.forEach(jobPostingService => {
			const checkbox = new Checkbox({
				key: jobPostingService._id,
				label: jobPostingService.name,
				value: false,
				config: {
					hideTopLabel: true,
					withImage: true,
					imageSrc: `/assets/job-posting-services-icons/${jobPostingService.icon}.svg`,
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
			const selectedServicesNames = this.jobPostingServices
				.filter(service => selectedServices.includes(service._id))
				.map(service => {
					return { name: service.name };
				});
			const payload = this.formatShareJobPayload(this.jobPostId, selectedServicesNames);
			this.shareJobPost(payload);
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
		this.jobPostListService.shareWithJobPostingService(payload).subscribe(() => {
			console.log('success');
			this.activeModal.close();
		});
	}
}
