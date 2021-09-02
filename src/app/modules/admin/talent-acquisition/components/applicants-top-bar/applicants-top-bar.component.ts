import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { APPLICATION_STAGES } from '@shared/constants';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-applicants-top-bar',
	templateUrl: './applicants-top-bar.component.html',
	styleUrls: ['./applicants-top-bar.component.scss'],
})
export class ApplicantsTopBarComponent implements OnInit {
	constructor(public modalService: NgbModal) {}

	@Input() jobId = '';
	@Input() stagesList: Stage[] = [];
	@Input() activeStage: Stage = {
		_id: '',
		name: '',
		order: 0,
		total_job_applications: 0,
		actions: [],
		fixed_name: '',
		fixed: false,
		skippable: false,
		deletable: false,
		applications_count: 0,
		deleted: false,
		final_stage: false,
		count: 0,
	};
	@Input() selectedApplicantsIdsLength = 0;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() bulkFeedbackSubmitted = new EventEmitter<any>();
	@Output() cvUploaded = new EventEmitter<any>();
	@ViewChild('uploadCvModal') uploadCvModal: any;
	@ViewChild('bulkFeedbackModal') bulkFeedbackModal: any;
	// TODO:: here this should be refactored to depend on stages actions
	applicationStages = APPLICATION_STAGES;

	ngOnInit(): void {}

	showModal(modalRef: any, size: string = 'lg'): void {
		this.modalService.open(modalRef, { centered: true, size }).result.then(
			() => {},
			() => {},
		);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
