import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-share-job-with-provider-response-modal',
	templateUrl: './share-job-with-provider-response-modal.component.html',
	styleUrls: ['./share-job-with-provider-response-modal.component.scss'],
})
export class ShareJobWithProviderResponseModalComponent implements OnInit {
	@Input() responses: ShareJobRequestModel[] = [];
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.share_with_job_posting_services_response',
		submitLabel: 'others.ok',
		type: 'submit',
		submitDisabled: false,
	};

	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {}
}
